-- Customer reviews. One per booking, written by the customer after the stay.
-- Run after 0001–0003. Safe to re-run.

create table if not exists public.reviews (
  id          uuid primary key default gen_random_uuid(),
  booking_id  uuid not null unique references public.bookings (id) on delete cascade,
  rating      smallint not null check (rating between 1 and 5),
  comment     text check (comment is null or char_length(comment) <= 1000),
  name        text not null check (char_length(name) between 1 and 60),
  pet         text not null check (char_length(pet) between 1 and 80),
  species     text not null default 'dog',
  hidden      boolean not null default false,
  created_at  timestamptz not null default now()
);

create index if not exists reviews_public_idx on public.reviews (created_at desc) where not hidden;

alter table public.reviews enable row level security;

-- The public site may read visible reviews, but never the booking link.
revoke all on public.reviews from anon, authenticated;
grant select (id, rating, comment, name, pet, species, created_at, hidden) on public.reviews to anon, authenticated;

drop policy if exists "Anyone can view visible reviews" on public.reviews;
create policy "Anyone can view visible reviews"
  on public.reviews for select
  to anon, authenticated
  using (not hidden);
