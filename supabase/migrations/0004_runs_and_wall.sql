-- Run limits and the plan wall (docs/funnel.md). Run once in the SQL editor, after 0001-0003.
--
-- 1. How many runs an account has used. Users can read their own count but can't
--    change it: the only way up is the function below (no insert/update policy).
-- 2. consume_run(): counts a run and says whether it's allowed. A free account gets
--    2 for the life of the account; a subscribed one (app_metadata.subscribed = true)
--    is unlimited. Keep the 2 in step with RUN_LIMITS in src/lib/flow/constants.ts.
-- 3. The feedback table learns one more kind, 'wall' (which button someone tapped).

create table if not exists public.flow_usage (
  user_id uuid primary key references auth.users (id) on delete cascade,
  runs int not null default 0
);

alter table public.flow_usage enable row level security;

drop policy if exists "Own usage: read" on public.flow_usage;
create policy "Own usage: read" on public.flow_usage
  for select using (auth.uid() = user_id);

create or replace function public.consume_run()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  subscribed boolean := coalesce(auth.jwt() -> 'app_metadata' ->> 'subscribed', 'false') = 'true';
  used int;
begin
  if uid is null then
    return jsonb_build_object('allowed', false, 'runs', 0);
  end if;

  insert into public.flow_usage (user_id, runs) values (uid, 0) on conflict (user_id) do nothing;

  if subscribed then
    update public.flow_usage set runs = runs + 1 where user_id = uid returning runs into used;
    return jsonb_build_object('allowed', true, 'runs', used);
  end if;

  -- one statement, so two runs pressed at once can't both squeeze in
  update public.flow_usage set runs = runs + 1 where user_id = uid and runs < 2 returning runs into used;
  if found then
    return jsonb_build_object('allowed', true, 'runs', used);
  end if;
  select runs into used from public.flow_usage where user_id = uid;
  return jsonb_build_object('allowed', false, 'runs', used);
end;
$$;

revoke all on function public.consume_run() from public;
grant execute on function public.consume_run() to authenticated;

alter table public.feedback drop constraint if exists feedback_kind_check;
alter table public.feedback add constraint feedback_kind_check
  check (kind in ('verdict', 'verdict-why', 'fix', 'fix-why', 'wish', 'general', 'wall'));
