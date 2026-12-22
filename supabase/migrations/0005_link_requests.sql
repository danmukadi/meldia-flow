-- "Email me the link" on the phone and tablet screen (docs/supabase-setup.md, section 7). Run once in the SQL editor.
--
-- One row per link sent, so the server can limit how many go out (per address, per visitor, and in total).
-- It holds scrambled copies only (HMAC-SHA256 hashes), never an email address or an IP address you could read.
-- Row Level Security is on with no policies, and the browser's roles have no access at all: only the server,
-- using the secret key, can read or write it. Rows older than a day are deleted by the server as it goes.

create table if not exists public.link_requests (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  email_hash text not null,
  ip_hash text not null
);

create index if not exists link_requests_email_idx on public.link_requests (email_hash, created_at);
create index if not exists link_requests_ip_idx on public.link_requests (ip_hash, created_at);
create index if not exists link_requests_created_idx on public.link_requests (created_at);

alter table public.link_requests enable row level security;
revoke all on table public.link_requests from anon, authenticated;
