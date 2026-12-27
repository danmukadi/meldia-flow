-- Counting visits that come through a shared link such as www.meldiaflow.com/tt (docs/supabase-setup.md, section 8).
-- Run once in the SQL editor.
--
-- One row per day and source, with two numbers: clicks (every visit) and visitors (first visit from a browser
-- that hasn't been counted before, found with a small cookie). No IP address, no user agent, no person is stored.
-- Only the server, using the secret key, can change it; read it in the Table Editor or with the queries in the docs.

create table if not exists public.link_clicks (
  day date not null default ((now() at time zone 'utc')::date),
  source text not null check (source ~ '^[a-z]{1,20}$'),
  clicks int not null default 0,
  visitors int not null default 0,
  primary key (day, source)
);

alter table public.link_clicks enable row level security;
revoke all on table public.link_clicks from anon, authenticated;

create or replace function public.count_click(p_source text, p_new_visitor boolean)
returns void
language sql
security definer
set search_path = public
as $$
  insert into public.link_clicks (day, source, clicks, visitors)
  values ((now() at time zone 'utc')::date, p_source, 1, case when p_new_visitor then 1 else 0 end)
  on conflict (day, source) do update
    set clicks = link_clicks.clicks + 1,
        visitors = link_clicks.visitors + case when p_new_visitor then 1 else 0 end;
$$;

revoke all on function public.count_click(text, boolean) from public, anon, authenticated;
grant execute on function public.count_click(text, boolean) to service_role;
