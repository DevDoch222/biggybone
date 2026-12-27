-- 0002: Per-pet daily rates (BiggyBone price list).
-- Bookings now list each pet category (pet_lines), the food option, the
-- new-client long-stay discount, the 70% deposit and payment progress.
-- Safe to run more than once.

alter table public.bookings
  add column if not exists food      text  not null default 'ours',
  add column if not exists pet_lines jsonb not null default '[]'::jsonb,
  add column if not exists discount  int   not null default 0,
  add column if not exists deposit   int   not null default 0,
  add column if not exists payment   text  not null default 'unpaid';

alter table public.bookings drop constraint if exists bookings_food_check;
alter table public.bookings add  constraint bookings_food_check check (food in ('ours', 'own'));

alter table public.bookings drop constraint if exists bookings_payment_check;
alter table public.bookings add  constraint bookings_payment_check check (payment in ('unpaid', 'deposit', 'paid'));

alter table public.bookings drop constraint if exists bookings_money_check;
alter table public.bookings add  constraint bookings_money_check check (discount >= 0 and deposit >= 0);

alter table public.bookings drop constraint if exists bookings_species_check;
alter table public.bookings add  constraint bookings_species_check
  check (species in ('dog', 'cat', 'rabbit', 'hamster', 'mixed'));

alter table public.bookings drop constraint if exists bookings_pets_check;
alter table public.bookings add  constraint bookings_pets_check check (pets between 1 and 10);

-- Used to tell new clients (long-stay discount) from returning ones.
create index if not exists bookings_email_idx on public.bookings (email);
create index if not exists bookings_phone_idx on public.bookings (phone);
