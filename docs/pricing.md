# Pricing (v1)

| Plan | Price | Notes |
|---|---|---|
| Monthly | **$9 / month** | Unlimited runs and up to 20 saved systems |
| Yearly | **$79 / year** | About $6.58 a month, roughly 27% less than paying monthly ($108/yr) |

## How it fits the app

1. **Guest:** build a capped system and run it for free, with a first-look result. Not saved on the computer. See [funnel.md](funnel.md).
2. **Sign up:** asked after a result they like, when they hit the cap, or when they try to save.
3. **Subscribe:** monthly or yearly, when they hit the wall. **There is no $1 trial** (decided: it would only prove that someone enters a card; the subscription itself is the real test).

The prices live in code in one place, `src/lib/pricing.ts`, so the sign-up prompt, the paywall and checkout can all show the same numbers.

## What each tier gets

| Tier | Runs | Saving |
|---|---|---|
| Guest | 1 | Can't save |
| Signed up (free) | 2 | 1 system |
| Subscribed | Unlimited | Up to 20 systems |

More on guests, caps and the three steps in [funnel.md](funnel.md).

## Open question

Flow is a planning tool, so people may open it only a few times a year. $9 a month then costs more than its use, and the yearly plan may fit better. To watch: how often people return, and which plan they pick. See "Replay value for Flow" in [ideas.md](ideas.md).

## Not built yet

- Payments and checkout: connected last, before going public. The main Meldia app already uses Stripe. Until then "subscribed" is a flag set by hand (see supabase-setup.md).
- Showing prices in the sign-up prompt or a paywall screen.
