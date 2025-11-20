create extension if not exists "uuid-ossp";
create table if not exists public.leads (
  id uuid primary key default uuid_generate_v4(),
  created_at timestamptz not null default now(),
  name text not null,
  email text not null,
  phone text,
  machine jsonb not null default '{}'::jsonb,
  price jsonb not null default '{}'::jsonb,
  user_id uuid
);
alter table public.leads enable row level security;
create policy "public_insert_leads" on public.leads for insert to public with check (true);
create policy "auth_select_leads" on public.leads for select to authenticated using (true);
create policy "auth_delete_leads" on public.leads for delete to authenticated using (true);
-- Create bucket 'machine-photos' in Storage UI and make it Public (or add policies).
