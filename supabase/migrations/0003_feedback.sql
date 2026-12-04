-- Feedback from the prompts in the app (docs/feedback.md). Run once in the SQL editor.
--
-- Anyone can send feedback, guests included, but nobody can read it from the
-- browser: there is no select policy, so you read it in the Supabase dashboard
-- (Table Editor). It holds the answer, tags, text, which run it was and the *type*
-- of result they saw. Never their cards, names or amounts.

create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id uuid references auth.users (id) on delete set null, -- null = a guest
  kind text not null check (kind in ('verdict', 'verdict-why', 'fix', 'fix-why', 'wish', 'general')),
  answer text check (char_length(answer) <= 20),
  tags text[] not null default '{}' check (cardinality(tags) <= 8),
  message text check (char_length(message) <= 600),
  run_number int check (run_number between 0 and 1000),
  result_kind text check (char_length(result_kind) <= 20),
  findings text[] not null default '{}' check (cardinality(findings) <= 12),
  fix_id text check (char_length(fix_id) <= 40)
);

create index if not exists feedback_created_at_idx on public.feedback (created_at desc);

alter table public.feedback enable row level security;

drop policy if exists "Anyone can send feedback" on public.feedback;
create policy "Anyone can send feedback" on public.feedback
  for insert to anon, authenticated
  with check (user_id is null or user_id = auth.uid());
