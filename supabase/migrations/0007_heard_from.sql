-- Counting the answers to "How did you hear about us?" on the phone screen that emails the link
-- (docs/supabase-setup.md, section 8). Run once in the SQL editor. Sign-up answers don't need this: they're saved
-- with the account.
--
-- One row per day and answer, with a number. No email, no IP address, no person is stored.
-- Only the server, using the secret key, can change it.

create table if not exists public.heard_from (
  day date not null default ((now() at time zone 'utc')::date),
  answer text not null check (answer ~ '^[a-z]{1,20}$'),
  answers int not null default 0,
  primary key (day, answer)
);

alter table public.heard_from enable row level security;
revoke all on table public.heard_from from anon, authenticated;

create or replace function public.count_heard_from(p_answer text)
returns void
language sql
security definer
set search_path = public
as $$
  insert into public.heard_from (day, answer, answers)
  values ((now() at time zone 'utc')::date, p_answer, 1)
  on conflict (day, answer) do update set answers = heard_from.answers + 1;
$$;

revoke all on function public.count_heard_from(text) from public, anon, authenticated;
grant execute on function public.count_heard_from(text) to service_role;
