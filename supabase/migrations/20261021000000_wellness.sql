create table if not exists public.water_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  amount_ml integer not null default 250 check (amount_ml between 1 and 2000),
  logged_at timestamptz not null default now()
);

alter table public.water_logs enable row level security;

create policy "Users can read their own water logs"
  on public.water_logs for select to authenticated
  using (auth.uid() = user_id);

create policy "Users can add their own water logs"
  on public.water_logs for insert to authenticated
  with check (auth.uid() = user_id);

create index if not exists water_logs_user_logged_at_idx
  on public.water_logs (user_id, logged_at desc);
