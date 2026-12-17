-- Seoulmate schema. Run in Supabase: Dashboard > SQL Editor > New query > Run.
-- Safe to re-run. Access is open to anyone holding the anon key, which suits a personal trip tracker.

create table if not exists public.trip_settings (
  id text primary key default 'main',
  budget_amount numeric(12, 2) not null check (budget_amount > 0),
  budget_currency text not null check (budget_currency in ('JPY', 'KRW')),
  krw_per_jpy numeric(10, 4) not null check (krw_per_jpy > 0),
  created_at timestamptz not null default now()
);

create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 120),
  category text not null check (category in ('food', 'cafe', 'transport', 'stay', 'shopping', 'activities', 'other')),
  amount numeric(12, 2) not null check (amount > 0),
  currency text not null check (currency in ('JPY', 'KRW')),
  expense_date date not null,
  note text,
  created_at timestamptz not null default now()
);

create table if not exists public.photos (
  id uuid primary key default gen_random_uuid(),
  url text not null,
  caption text not null default '',
  expense_id uuid references public.expenses (id) on delete set null,
  taken_on date not null default current_date,
  source text not null check (source in ('cloudinary', 'local', 'sample')),
  created_at timestamptz not null default now()
);

create index if not exists expenses_expense_date_idx on public.expenses (expense_date desc);
create index if not exists photos_expense_id_idx on public.photos (expense_id);
create index if not exists photos_taken_on_idx on public.photos (taken_on desc);

alter table public.trip_settings enable row level security;
alter table public.expenses enable row level security;
alter table public.photos enable row level security;

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.trip_settings to anon, authenticated;
grant select, insert, update, delete on public.expenses to anon, authenticated;
grant select, insert, update, delete on public.photos to anon, authenticated;

drop policy if exists "anon full access trip_settings" on public.trip_settings;
create policy "anon full access trip_settings" on public.trip_settings
  for all to anon, authenticated using (true) with check (true);

drop policy if exists "anon full access expenses" on public.expenses;
create policy "anon full access expenses" on public.expenses
  for all to anon, authenticated using (true) with check (true);

drop policy if exists "anon full access photos" on public.photos;
create policy "anon full access photos" on public.photos
  for all to anon, authenticated using (true) with check (true);
