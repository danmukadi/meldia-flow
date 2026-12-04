-- How many systems an account can keep: one on the free plan, twenty when
-- subscribed (`app_metadata.subscribed` = true, which only the server side of
-- Supabase can set). The app checks this too and says so in plain words; this
-- trigger is the backstop, because the browser can talk to the table directly.
-- Keep the numbers in step with SYSTEM_LIMITS in src/lib/flow/constants.ts.
-- Run in the SQL editor after 0001.

create or replace function public.flow_systems_enforce_limit()
returns trigger language plpgsql as $$
declare
  max_systems int;
begin
  max_systems := case
    when coalesce(auth.jwt() -> 'app_metadata' ->> 'subscribed', 'false') = 'true' then 20
    else 1
  end;
  if (select count(*) from public.flow_systems where user_id = new.user_id) >= max_systems then
    raise exception 'system_limit' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

drop trigger if exists flow_systems_enforce_limit on public.flow_systems;
create trigger flow_systems_enforce_limit
  before insert on public.flow_systems
  for each row execute function public.flow_systems_enforce_limit();
