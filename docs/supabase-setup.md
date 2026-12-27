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

`.env.local` is already ignored by git. The **secret** (service role) key is only for payments (section 6), and never gets a `NEXT_PUBLIC_` name.

## 3. Create the table

Open **SQL Editor** in Supabase, paste in `supabase/migrations/0001_flow_systems.sql`, and run it. It creates `flow_systems`, which has one row per saved system with the whole board as JSON. It also adds Row Level Security policies, so users can only read and write their own systems.

## 3b. Limit how many systems an account keeps

Run `supabase/migrations/0002_system_limit.sql` too. A free account can keep **1** saved system and a subscribed one **20** (`SYSTEM_LIMITS` in `src/lib/flow/constants.ts`; keep the numbers in the SQL in step). The app checks this and explains it, and this trigger is the backstop, since the browser can talk to the table directly.

"Subscribed" is a flag, `subscribed: true` in the user's `app_metadata`, set by the Stripe webhook (section 6). Only the server side of Supabase can set it (a user can't give it to themselves). To try the paid plan on an account, run this in the SQL editor, then sign out and back in so the new flag reaches the session:

```sql
update auth.users
set raw_app_meta_data = raw_app_meta_data || '{"subscribed": true}'
where email = 'the-account@example.com';
```

A flag set this way stays until you remove it: Stripe doesn't know about it.

## 3c. Feedback

Run `supabase/migrations/0003_feedback.sql` too. It creates the `feedback` table behind the in-app feedback prompts (see [feedback.md](feedback.md)). Anyone can send feedback, nobody can read it from the browser: you read it in the Table Editor.

## 3d. Run limits and the plan wall

Run `supabase/migrations/0004_runs_and_wall.sql` too. It adds `flow_usage` (how many runs each account has used; users can read their own count but only the `consume_run` function can raise it) and lets the feedback table record which button someone tapped on the plan wall (kind `wall`).

Limits (`RUN_LIMITS` in `src/lib/flow/constants.ts`; the free account's 2 is also in the SQL): a guest gets 1 run per visit (counted in the tab), a free account 2 for the life of the account, a subscribed account no limit. Out of runs, they see the plan wall (see [funnel.md](funnel.md)).

While testing:
- To get a free account's runs back: `update public.flow_usage set runs = 0 where user_id = (select id from auth.users where email = 'the-account@example.com');`
- To skip the run limits entirely in development, set `SKIP_RUN_LIMITS_WHILE_TESTING` to `true` in `src/lib/flow/constants.ts` (it has no effect in production).
- If the run count can't be checked (an outage), the run goes ahead.

## 4. Auth settings

Under **Authentication → Providers**, email is on by default.

**Confirm email:** with it on, new users must click the link in their email before they can sign in, and the sign-up prompt tells them so. With it off, signing up signs them straight in, and whatever they were doing (like saving) carries on. Turning it off is handy while testing.

## 5. Forgot password

Under **Authentication → URL Configuration → Redirect URLs**, add `http://localhost:3000/reset-password`, and the same on the live domain. Without it Supabase sends the link to the Site URL instead, and nothing happens there.

Change the **Reset Password** email template's link to the one below. Supabase's own link signs the person in as soon as it's opened, and only works in the browser it was asked from. This one signs nobody in until a new password is sent, and opens anywhere (a phone, say):

```
{{ .SiteURL }}/reset-password?token_hash={{ .TokenHash }}&type=recovery
```

That uses the Site URL, so it points wherever that's set. After the password is changed, the app signs the account out everywhere.

## How it works in the app

- **Guests** build a capped system (`GUEST_LIMITS`) that lives in the tab only, so a finance board is never left on a shared computer. They can run it for free. Signing up moves the board into the account. See [funnel.md](funnel.md).
- **No sign-up or login page, on purpose.** For v1 the goal is observations and feedback, so there's the least friction possible: a small sign up / sign in modal over the app, which opens when a guest runs out of free runs or tries to save. A real sign-up page can come later.
- **The sign-up modal checks as they go:** a name, a valid email, a password of at least 8 characters (the form is stricter than Supabase's own minimum of 6) and a matching confirmation, with a message under each field that needs fixing, and a show / hide eye on the password fields. Supabase's errors are put in plain words (an email that already has an account offers "Sign in instead", wrong credentials, too many tries, no connection). When email confirmation is on, a "Check your email" step follows sign-up. "Forgot password?" on sign in emails a link to `/reset-password`.
- **Log in and log out:** a round icon across from the logo at the top of the Home tab. A guest sees "log in" (it opens the modal on signing in) and a signed-in user sees "log out" (the exit icon). Logging out clears the account's saved systems from the sidebar and forgets the open system's saved id, but the board stays in the browser, as a guest's does. It's hidden until we know whether someone is signed in, and when accounts aren't set up.
- **While testing:** in development only, the guest limit is off and a system can be run without an income or an expense (`RELAXED_RUN_RULES` in `src/lib/flow/constants.ts`). Production always uses the real rules.
- **Signed-in users' systems save themselves** a moment after each change (`useBoardStorage`), and load when they sign in. The Save System button saves right now.
- **Save System:**
  - Guests are asked to sign up first.
  - Signed-in users save to their account through `saveSystem` in `src/server/systems.ts`.
  - The button spins while saving, then shows a green check, or red if it failed.
  - Saving again updates the same system instead of creating a copy.
- **Several systems:**
  - **New system** (`bx-sitemap`, next to the Saved Systems title) saves the open system and starts a blank one. A guest is asked first, since theirs isn't kept. A free account that already has its one system is asked whether the new one should replace it. A subscribed account at 20 is told to delete one first.
  - **Open** a saved system by clicking it. The current one is saved first.
  - **Rename** and **delete** appear when you hover a row (pencil and bin). Both ask in a small modal. Rename also changes the name on the board's key. Deleting the open system blanks the screen.
  - A guest can't save at all.
- **Saved Systems** (left sidebar) lists the signed-in user's systems, newest first, with when each was last saved ("just now", "5 min ago"...). It refreshes right after every save, and the system that's open now is marked. Guests see a nudge to sign up.
- **Server Functions** (`src/server/systems.ts`) check the signed-in user and validate the board on every call, because they can be called directly, not only from the app.
- **Settings** (`/app/settings`, opened from the cog in the sidebar, which saves the board first) is a full page: your plan and what you've used (runs, saved systems), your name and password, downloading or deleting all your saved systems, and a plain privacy note. Guests see a sign-up card and the privacy note. Changing the password asks for the current one first. Deleting the account isn't built (it needs the secret key on the server): the page says to email us if `NEXT_PUBLIC_CONTACT_EMAIL` is set in `.env.local`, otherwise to use the Feedback link. Designs: `/app/test-settings`.
- **Session:** `src/proxy.ts` keeps the sign-in session fresh on `/app` pages.

## Not built yet

- Payments. Until then the subscription flag above is set by hand.
- Choosing which system loads on sign-in: it's always the most recently saved.

## 6. Payments (Stripe)

Subscribe opens Stripe's checkout page (`src/server/checkout.ts`). Paying there makes Stripe call `/api/stripe/webhook`, which sets the account's `subscribed` flag from what Stripe says (`src/lib/stripe/membership.ts`). Members stay members while a payment is being retried, and until the end of the paid period after they cancel.

1. In Stripe, make the $9 monthly and $79 yearly prices, and turn on the customer portal.
2. Fill in the payment values from `.env.local.example`.
3. Add a webhook in Stripe at `https://www.meldiaflow.com/api/stripe/webhook` (keep the `www`: Stripe doesn't follow redirects), snapshot payloads, with `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `customer.subscription.updated` and `customer.subscription.deleted`. Its signing secret is `STRIPE_WEBHOOK_SECRET`.
4. On a laptop, `stripe listen --forward-to localhost:3000/api/stripe/webhook` and use the secret it prints instead.

Test card: `4242 4242 4242 4242`, any future date and CVC. Refunds aren't handled: cancel the subscription as well when you refund someone.

Clearing sandbox memberships before real money (accounts that paid with a test card have a `stripe_customer_id`; ones you marked by hand don't, so they're left alone). Run in the SQL editor:

```sql
update auth.users
set raw_app_meta_data = raw_app_meta_data - 'subscribed' - 'stripe_customer_id'
where raw_app_meta_data ? 'stripe_customer_id';
```

The refund policy (7 days) is in the terms page, and checkout repeats it beside the Pay button (`src/server/checkout.ts`).

**Before real money:** on Vercel's Production add the live values: `STRIPE_LIVE_SECRET` (it wins over `STRIPE_SECRET_KEY` when both exist; keep it out of `.env.local`), the live prices, the live webhook's `STRIPE_WEBHOOK_SECRET` and `NEXT_PUBLIC_STRIPE_PORTAL_URL`, clear test memberships, and update the privacy and terms pages, which still say the app doesn't take card payments.

## 7. "Email me the link" (phones and tablets)

On a phone or tablet the app shows "Open Meldia Flow on a laptop or desktop" with a box for an email address. Entering one sends a fixed email with a link to the app (`src/server/desktopLink.ts`), to open later on a computer.

1. Run `supabase/migrations/0005_link_requests.sql`. It keeps scrambled copies of the address and the visitor, only to apply the limits, and clears them after a day.
2. In Resend, make an API key with **Sending access** for your sending domain and set `MELDIA_RESEND_KEY` (`.env.local` and Vercel, server only).
3. Limits (top of the file): 2 per address and 6 per visitor an hour, 40 an hour and 150 a day in total. The total protects the Resend allowance that sign-up confirmation and password-reset emails share. If your Resend plan sends fewer than 150 a day, lower `allPerDay`.

Not built: a CAPTCHA. The hidden field and the limits are the only defences. If it's abused, add Cloudflare Turnstile.

## 8. Counting visits from shared links (`/tt`)

`www.meldiaflow.com/tt` is the link to put in TikTok. It counts the visit and sends the person to the homepage (`src/app/tt/route.ts`). To add another, such as `/ig`, copy that folder and change `SOURCE`.

1. Run `supabase/migrations/0006_link_clicks.sql`. It needs `SUPABASE_SECRET_KEY` on the server, like payments.
2. Read the numbers in Supabase (Table Editor → `link_clicks`, or the SQL editor):

```sql
-- visits per day: clicks is every visit, visitors is first visits from a browser not counted before
select day, source, clicks, visitors from public.link_clicks order by day desc;

-- how many of each source's sign-ups became members
select raw_user_meta_data->>'source' as source,
       count(*) as signups,
       count(*) filter (where raw_app_meta_data->>'subscribed' = 'true') as members
from auth.users
where raw_user_meta_data ? 'source'
group by 1;
```

Programs that make link previews are sent on but not counted, so the numbers are people, roughly. The cookie (`flow_src`, 30 days, just the word "tiktok") also tags sign-ups with where they came from. The privacy page says so.

### "How did you find us?"

An optional question (answers in `src/lib/heardFrom.ts`, buttons in `src/components/app/HeardFrom.tsx`) at sign-up and on the phone screen that emails the link.

1. Sign-up answers are saved with the account, with nothing to set up.
2. Phone answers are a daily count. Run `supabase/migrations/0007_heard_from.sql` first; until then the email still goes out, but the answer isn't counted.

```sql
-- sign-ups, and how many became members, by answer
select coalesce(raw_user_meta_data->>'heard_from', 'no answer') as heard_from,
       count(*) as signups,
       count(*) filter (where raw_app_meta_data->>'subscribed' = 'true') as members
from auth.users
group by 1 order by 2 desc;

-- phone visitors who asked for the link, by answer
select answer, sum(answers) as answers from public.heard_from group by 1 order by 2 desc;
```
