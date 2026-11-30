-- Saved systems for Meldia Flow.
-- Run this in the Supabase SQL editor (or with the Supabase CLI) once.
--
-- One row per saved system. The whole board (cards, links, the system's key)
-- is stored as JSON in `board`, the same shape the app uses (Board in
-- src/lib/flow/types.ts). Row Level Security: every user can only see and
-- change their own systems.

create table if not exists public.flow_systems (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null default 'Untitled System',
  board jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists flow_systems_user_id_idx on public.flow_systems (user_id);

-- keep updated_at current
create or replace function public.flow_systems_touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists flow_systems_touch_updated_at on public.flow_systems;
create trigger flow_systems_touch_updated_at
  before update on public.flow_systems
  for each row execute function public.flow_systems_touch_updated_at();

-- Row Level Security: only the owner
alter table public.flow_systems enable row level security;

drop policy if exists "Own systems: read" on public.flow_systems;
create policy "Own systems: read" on public.flow_systems
  for select using (auth.uid() = user_id);

drop policy if exists "Own systems: create" on public.flow_systems;
create policy "Own systems: create" on public.flow_systems
  for insert with check (auth.uid() = user_id);

drop policy if exists "Own systems: update" on public.flow_systems;
create policy "Own systems: update" on public.flow_systems
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Own systems: delete" on public.flow_systems;
create policy "Own systems: delete" on public.flow_systems
  for delete using (auth.uid() = user_id);
