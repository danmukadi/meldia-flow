# Pricing (v1)

| Plan | Price | Notes |
|---|---|---|
| Trial | **$1** for **7 days** | Low-friction entry after the free runs |
| Monthly | **$9 / month** | After the trial |
| Yearly | **$79 / year** | About $6.58 a month, roughly 27% less than paying monthly ($108/yr) |

## How it fits the app

1. **Guest:** build a system and run it for free, up to `FREE_GUEST_RUNS` (2) runs. See `src/hooks/useGuestRuns.ts`.
2. **Sign up:** asked after the free runs, or when trying to save.
3. **Trial, then a plan:** $1 for 7 days, then monthly or yearly.

The prices live in code in one place, `src/lib/pricing.ts`, so the sign-up prompt, the paywall and checkout can all show the same numbers.

## Not built yet

- Payments and checkout. The main Meldia app already uses Stripe.
- Checking whether a user is on a trial or a plan, and locking runs and saving behind it. Today only the free-run count and sign-up exist.
- Showing prices in the sign-up prompt or a paywall screen.
