-- BiggyBone PetHub: initial schema
-- Run in Supabase: Dashboard → SQL Editor → paste & run (or `supabase db push`).
--
-- Security model: Row Level Security is ON for every table. The only public
-- policy is "read active products". Everything else is read/written by the
-- Next.js server with the service-role key, after it has checked the staff
-- member's session and role in code (src/lib/auth.ts).

create extension if not exists pgcrypto;

-- ───────────────────────── Staff ─────────────────────────
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text not null default '',
  role        text not null default 'staff' check (role in ('owner', 'staff')),
  created_at  timestamptz not null default now()
);

-- ───────────────────────── Bookings ─────────────────────────
create table public.bookings (
  id          uuid primary key default gen_random_uuid(),
  ref         text not null unique,
  status      text not null default 'pending'
              check (status in ('pending', 'confirmed', 'checked_in', 'checked_out', 'cancelled')),
  service     text not null check (service in ('boarding', 'daycare')),
  suite_id    text,
  check_in    date not null,
  check_out   date not null,
  pets        int  not null default 1 check (pets between 1 and 5),
  pet_name    text not null,
  species     text not null check (species in ('dog', 'cat')),
  breed       text,
  age         text,
  size        text,
  notes       text,
  owner_name  text not null,
  email       text not null,
  phone       text not null,
  add_ons     text[] not null default '{}',
  total       int  not null check (total >= 0),
  staff_notes text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  check (check_out >= check_in)
);
create index bookings_dates_idx  on public.bookings (check_in, check_out);
create index bookings_status_idx on public.bookings (status);
create index bookings_created_idx on public.bookings (created_at desc);

-- ───────────────────────── Shop ─────────────────────────
create table public.products (
  id               uuid primary key default gen_random_uuid(),
  slug             text not null unique,
  name             text not null,
  description      text not null default '',
  category         text not null,
  price            int  not null check (price >= 0),
  compare_at_price int  check (compare_at_price is null or compare_at_price >= 0),
  stock            int  not null default 0 check (stock >= 0),
  low_stock_at     int  not null default 5 check (low_stock_at >= 0),
  image_url        text,
  active           boolean not null default true,
  featured         boolean not null default false,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index products_category_idx on public.products (category);

create table public.orders (
  id              uuid primary key default gen_random_uuid(),
  ref             text not null unique,
  status          text not null default 'new'
                  check (status in ('new', 'confirmed', 'out_for_delivery', 'delivered', 'cancelled')),
  customer_name   text not null,
  phone           text not null,
  email           text,
  delivery_method text not null check (delivery_method in ('pickup', 'delivery')),
  address         text,
  notes           text,
  items           jsonb not null,           -- [{product_id, slug, name, price, qty}]
  subtotal        int not null,
  delivery_fee    int not null default 0,
  total           int not null,
  staff_notes     text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index orders_status_idx  on public.orders (status);
create index orders_created_idx on public.orders (created_at desc);

-- ───────────────────────── Inbox ─────────────────────────
create table public.messages (
  id         uuid primary key default gen_random_uuid(),
  ticket     text not null unique,
  name       text not null,
  email      text not null,
  phone      text,
  topic      text,
  message    text not null,
  handled    boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.subscribers (
  email      text primary key,
  created_at timestamptz not null default now()
);

-- ───────────────────────── Audit ─────────────────────────
create table public.activity_log (
  id         bigint generated always as identity primary key,
  actor_id   uuid references auth.users (id) on delete set null,
  actor_name text not null,
  action     text not null,          -- e.g. "booking.status", "product.update"
  entity     text not null,          -- e.g. "booking", "product"
  entity_id  text,
  details    jsonb not null default '{}',
  created_at timestamptz not null default now()
);
create index activity_created_idx on public.activity_log (created_at desc);

-- ───────────────────────── updated_at ─────────────────────────
create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

create trigger bookings_touch before update on public.bookings for each row execute function public.touch_updated_at();
create trigger products_touch before update on public.products for each row execute function public.touch_updated_at();
create trigger orders_touch   before update on public.orders   for each row execute function public.touch_updated_at();

-- ───────────────────────── Stock functions ─────────────────────────
-- Places an order atomically: locks each product row, checks stock, decrements
-- it, and stores the order with server-side prices. Raises OUT_OF_STOCK:<name>
-- or UNAVAILABLE:<id> so the API can tell the customer exactly what failed.
create or replace function public.place_order(
  p_ref             text,
  p_customer_name   text,
  p_phone           text,
  p_email           text,
  p_delivery_method text,
  p_address         text,
  p_notes           text,
  p_delivery_fee    int,
  p_items           jsonb      -- [{product_id: uuid, qty: int}]
) returns public.orders
language plpgsql
set search_path = public
as $$
declare
  it        jsonb;
  prod      public.products;
  qty       int;
  lines     jsonb := '[]'::jsonb;
  sub       int := 0;
  result    public.orders;
begin
  if jsonb_array_length(p_items) = 0 then
    raise exception 'EMPTY_CART';
  end if;

  for it in select * from jsonb_array_elements(p_items) loop
    qty := (it ->> 'qty')::int;
    if qty is null or qty < 1 or qty > 50 then
      raise exception 'BAD_QTY';
    end if;

    select * into prod from public.products
     where id = (it ->> 'product_id')::uuid and active
     for update;

    if not found then
      raise exception 'UNAVAILABLE:%', it ->> 'product_id';
    end if;
    if prod.stock < qty then
      raise exception 'OUT_OF_STOCK:%', prod.name;
    end if;

    update public.products set stock = stock - qty where id = prod.id;

    lines := lines || jsonb_build_object(
      'product_id', prod.id, 'slug', prod.slug, 'name', prod.name,
      'price', prod.price, 'qty', qty, 'image_url', prod.image_url);
    sub := sub + prod.price * qty;
  end loop;

  insert into public.orders (ref, customer_name, phone, email, delivery_method, address, notes,
                             items, subtotal, delivery_fee, total)
  values (p_ref, p_customer_name, p_phone, nullif(p_email, ''), p_delivery_method,
          nullif(p_address, ''), nullif(p_notes, ''), lines, sub, p_delivery_fee, sub + p_delivery_fee)
  returning * into result;

  return result;
end $$;

-- Adds (or removes) stock without ever going below zero. Returns the new stock.
create or replace function public.adjust_stock(p_product_id uuid, p_delta int)
returns int
language sql
set search_path = public
as $$
  update public.products
     set stock = greatest(0, stock + p_delta)
   where id = p_product_id
  returning stock;
$$;

-- Cancels an order and puts its items back on the shelf, exactly once.
create or replace function public.cancel_order(p_order_id uuid)
returns public.orders
language plpgsql
set search_path = public
as $$
declare
  o  public.orders;
  it jsonb;
begin
  select * into o from public.orders where id = p_order_id for update;
  if not found then raise exception 'NOT_FOUND'; end if;
  if o.status = 'cancelled' then return o; end if;

  for it in select * from jsonb_array_elements(o.items) loop
    update public.products
       set stock = stock + (it ->> 'qty')::int
     where id = (it ->> 'product_id')::uuid;
  end loop;

  update public.orders set status = 'cancelled' where id = o.id returning * into o;
  return o;
end $$;

-- Only the server (service role) may call these.
revoke all on function public.place_order(text, text, text, text, text, text, text, int, jsonb) from public, anon, authenticated;
revoke all on function public.adjust_stock(uuid, int) from public, anon, authenticated;
revoke all on function public.cancel_order(uuid) from public, anon, authenticated;
grant execute on function public.place_order(text, text, text, text, text, text, text, int, jsonb) to service_role;
grant execute on function public.adjust_stock(uuid, int) to service_role;
grant execute on function public.cancel_order(uuid) to service_role;

-- ───────────────────────── Row Level Security ─────────────────────────
alter table public.profiles     enable row level security;
alter table public.bookings     enable row level security;
alter table public.products     enable row level security;
alter table public.orders       enable row level security;
alter table public.messages     enable row level security;
alter table public.subscribers  enable row level security;
alter table public.activity_log enable row level security;

create policy "Anyone can view active products"
  on public.products for select
  to anon, authenticated
  using (active);

-- ───────────────────────── Storage ─────────────────────────
-- Public bucket for product photos (uploads happen server-side).
insert into storage.buckets (id, name, public)
values ('products', 'products', true)
on conflict (id) do nothing;
