# Feedback (v1 plan)

The point of v1 is observations and feedback, so we ask at the moments people have something to say, in the least intrusive way. The designs are on `/app/test-feedback` (dev only, nothing is sent from there). **The prompts are linked into the app** and save to the `feedback` table: run `supabase/migrations/0003_feedback.sql` once in the SQL editor, then read the answers in the Supabase Table Editor. Without Supabase set up, the prompts don't show.

## The four prompts

1. **After the first run: "Did we get your month right?"** Bottom of Results, in Sterling's voice, once his intro is done. Spot on / Close / Not really. "Close" and "Not really" open "What's off?" with chips (left things out, numbers are rough, the advice doesn't fit me, confusing) and an optional line. Asked once.
2. **On a fix: "Would you actually do this?"** Yes / Maybe / No at the bottom of a fix's page. "No" asks why (can't give that up, not enough, not for me). Once per fix. This tests whether the advice fits real lives.
3. **After the second run: "What would make this more useful?"** One open box. Someone who ran it twice cares, and may have ideas for what the app should do.
4. **Always there: "Feedback"** in the sidebar footer, "The more you tell us, the better this gets." Opens a small box (something broke / an idea / something else).

## What's stored

A `feedback` table in Supabase: the answer, tags, text, which run it was, guest or signed in (and the user id when signed in), and the *type* of result they saw (overspending, plan, fits, which problems were flagged). **Not** their cards, names or amounts. The prompts say so in one line. Inserts go through a server function that validates and caps lengths; the table can't be read from the browser.

## How it behaves

- A one-tap answer (Spot on, Close, Not really / Yes, Maybe, No) is sent the moment it's tapped, as kind `verdict` / `fix`. If they go on to the chips and text, that's sent as a second row, `verdict-why` / `fix-why`. The open questions are `wish` and `general`.
- Asked once per device: the device remembers a run count and which prompts were answered (`src/hooks/feedbackStore.ts`, a number and some flags, nothing from the board). Prompt 1 shows until answered; prompt 3 shows from the second run, after prompt 1 has been answered; prompt 2 is once per fix.
- What's saved with each answer: the run number, the kind of result (`overspending`, `plan`, `fits`), the kinds of finding raised (like `Spending:Warning`), and the fix id. Never a card's name or amount.
- The server (`src/server/feedback.ts`) accepts only known kinds, answers and chips, and caps the text at 600 characters. Anyone can insert, nobody can read from the browser. There's no rate limit yet: if the table ever gets spammed, add one.

## Not decided

- The exact wording of prompt 1 ("Did we get your month right?").
- Whether prompt 2 earns its place (it asks people to commit to an action; we'll see what the answers look like).
