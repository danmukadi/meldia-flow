# Supabase setup

Accounts (Supabase Auth) and saving systems (a Supabase table) are wired in. Until the steps below are done, the app runs as a guest: no run limit, and Save System explains that accounts aren't set up yet.

## 1. Create the project

Create a new project at supabase.com.

## 2. Add the keys

1. Copy `.env.local.example` to `.env.local`.
2. Fill in the two values from **Project Settings → API**:
   - `NEXT_PUBLIC_SUPABASE_URL` is the Project URL.
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` is the anon / publishable key. It's safe in the browser, because Row Level Security decides what each user can touch.
3. Restart the dev server (`npm run dev`) so it picks up the new values.

`.env.local` is already ignored by git. Never put the **service role** key in it.

## 3. Create the table

Open **SQL Editor** in Supabase, paste in `supabase/migrations/0001_flow_systems.sql`, and run it. It creates `flow_systems`, which has one row per saved system with the whole board as JSON. It also adds Row Level Security policies, so users can only read and write their own systems.

## 4. Auth settings

Under **Authentication → Providers**, email is on by default.

**Confirm email:** with it on, new users must click the link in their email before they can sign in, and the sign-up prompt tells them so. With it off, signing up signs them straight in, and whatever they were doing (like saving) carries on. Turning it off is handy while testing.

## How it works in the app

- **Guests** can build a system and run it `FREE_GUEST_RUNS` times (2, set in `src/hooks/useGuestRuns.ts`). The next run asks them to sign up. The count is kept in their browser, which makes it a soft limit for v1. A real limit would be checked on the server.
- **While testing:** in development only, the guest limit is off and a system can be run without an income or an expense (`RELAXED_RUN_RULES` in `src/lib/flow/constants.ts`). Production always uses the real rules.
- **Save System:**
  - Guests are asked to sign up first.
  - Signed-in users save to their account through `saveSystem` in `src/server/systems.ts`.
  - The button spins while saving, then shows a green check, or red if it failed.
  - Saving again updates the same system instead of creating a copy.
- **Saved Systems** (left sidebar) lists the signed-in user's systems, newest first, with when each was last saved ("just now", "5 min ago"...). It refreshes right after every save, and the system that's open now is marked. Guests see a nudge to sign up.
- **Server Functions** (`src/server/systems.ts`) check the signed-in user and validate the board on every call, because they can be called directly, not only from the app.
- **Session:** `src/proxy.ts` keeps the sign-in session fresh on `/app` pages.

## Not built yet

- A way to sign out. It could live in the Settings tab.
- Opening a saved system from the sidebar list (the list is live; `loadSystem` in `src/server/systems.ts` is ready for it).
- Guest boards stay in the browser after signing up, and only reach the account when saved.
