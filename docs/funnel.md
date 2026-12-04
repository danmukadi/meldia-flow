# Guests, accounts and the funnel (v1 plan)

The goal of v1 is **observations and feedback**, so the first rule is the least friction possible. There's no sign-up or login page, only a small modal over the app. This page is the plan for how a visitor moves from trying the app to having an account.

## What's built (phase 1: guest, then a free account)

Payment isn't built, so for now a signed-up user gets the full system for free. The $1 trial gate comes later (see the open question below).

- **Guests:** the board lives in the tab only (`sessionStorage`, `src/hooks/boardStorage.ts`). The board an earlier version left in permanent browser storage is moved into the tab once and then deleted.
- **Caps:** `GUEST_LIMITS` in `src/lib/flow/constants.ts`: 1 income, 4 expenses and 1 saving, and **no groups of expenses**: in the single-or-group choice the group option has a lock that opens the sign-up modal ("Add the rest of your system"). At a limit the add list shows a lock too. The numbers are first guesses to tune.
- **Guest results:** "So far so good." and a note instead of "Your system works.", plus a "Want a true result?" card that opens sign-up. Overspending and a plan that doesn't fit stay firm, with a note that the real picture can only be tighter.
- **Signing up moves the board into the account** (`src/hooks/useBoardStorage.ts`). The account's copy is then the real one: it loads on sign-in and saves a moment after each change. One system loads on sign-in (the most recently saved); an account can hold several.
- **Signing in with a board on screen and a system already saved** asks which to keep (the tab's replaces the saved one, or the account's wins).
- **Starting a new system, and switching between saved ones.** The Saved Systems list in the sidebar has a "New system" button (`bx-sitemap`) and each saved system can be clicked to open it. A signed-in user's current system is saved first, so nothing is lost, and the next save creates a new system (a free account keeps one system, so for them New system replaces it after a warning; a subscribed account keeps up to 20). A guest is asked first, because their system isn't kept anywhere. Saved systems can also be renamed and deleted (hover a row), each with its own confirm. Either way Results goes back to its starting screen.
- **Logging out** saves the latest changes, then clears the board from the screen. The modal says so.
- **The 2-free-runs limit is gone.** The caps do that job. `useGuestRuns` is deleted.
- **Without Supabase set up** there are no accounts, so no caps and no saving: the board still lives only in the tab.

## Why guests aren't saved on the computer

Today the working board is autosaved in the browser for everyone. A finances board, even one typed by hand, shouldn't sit in a browser that someone else on that computer could open. So the plan is:

- **A guest's system lives only for the visit.** Not stored on the computer. Either in memory (a refresh loses it) or in tab storage (`sessionStorage`: it survives an accidental refresh and is gone when the tab closes). Tab storage is the likelier choice.
- **A plain notice for guests:** "Your system isn't saved. Sign up to keep it."
- **A guest's system moves into the account at sign-up.** It's still in memory when the sign-up modal opens, so it can be saved on the spot. Their first taste isn't lost.
- **Signed in:** the account's copy is the real one. It loads on sign-in and saves as they go, and the browser copy is cleared on log out. With no browser copy to clash with it, there's no "which one wins" question.

## Caps for guests

Guests can add a limited number of each kind of card. That gets them to a first result faster (what we want to observe), makes sign-up a natural upgrade ("set up your full system"), and keeps less data at risk.

- The caps are by kind of card, for example 1 income, a handful of expenses and 1 saving. A group of expenses holds many lines in one card, so a card count wouldn't limit the detail: guests can't add groups at all. **The numbers are not settled.**
- The guest run limit (`FREE_GUEST_RUNS`) was removed, since the caps do that job.

## Funnel-specific language for guest results

A guest's system is partial, so the results can't promise what a full one can. The key point: **a partial system can only understate what goes out.** So:

- **Bad news is firm.** If a partial system already overspends or doesn't fit, the real one is at least that bad. Say it as it is.
- **Good news is provisional.** "Your system works" can't be said when bills may be missing. A guest gets **"So far so good."**, plus a line explaining that this only covers what they've added, and an invitation to sign up and add the rest for a true result. The firm "Your system works." is for a full, signed-in system.

## The tiers

| Who | What they get |
|---|---|
| **Guest** | Builds a capped system, sees the result with the guest wording. Not saved. |
| **Signed up** | Saves **one** system to the account. |
| **Paid** | Saves up to **20** systems, with no caps, and the firm results. |

The sign-up is asked for after the guest has seen a result they like, not before.

## Decided: three steps, no $1 trial

The alternative was a hard $1 trial and paywall at the door (no guest mode, no caps). **We're going with three steps** (guest, signed up, subscribed): every ask comes after value has been shown, and the real subscription is the test of whether people will pay, so a $1 trial in front of it would add friction without proving more. Payments are built last.

- **Guest:** can't save; a capped system and **1 run**.
- **Signed up, not subscribed:** saves **one** system and gets **2 runs**, then meets the wall ("Subscribe to keep running and to save up to 20 systems").
- **Subscribed:** everything unlocked: unlimited runs and up to 20 saved systems.
- **How runs are counted:** a guest's in the tab (resets when it closes, which is fine for a nudge); a free account's for the life of the account, on the server (`consume_run`, migration 0004). Runs a guest used before signing up don't carry over.
- **At the wall** a guest sees a side-by-side choice: free account or member, with membership the one we lean on (`PlanChoice.tsx`); a free account sees the member card alone. Why lean on it: a free account only has 2 runs, so signing up first just leads to a second wall.

Stripe is connected last, before going public. Until then "subscribed" is a flag set by hand.

## Known loophole, and what to do about it (decided: launch as is and test)

Flow is used a few times a month at most, so one full run can be the whole job. A free account (2 runs, 1 saved system) can build its system, see the verdict, try a fix and leave. Someone could also make a new email each month. We're launching as is and treating it as the experiment; testing is the priority.

- **In our favour:** runs count for the life of the account, so when a free user comes back (the moment they need it again) the wall is waiting. A new email also loses the saved system, so it means rebuilding everything.
- **What a free account is for:** their email. It lets us learn from them: ask questions, reach out, and, later, catch people who fell out of the loop and find out why.
- **Numbers to watch:** how many guests pick free versus subscribe (the wall logs the choice, kind `wall`); how many free accounts come back after a week or more; how many of those who return and hit the wall subscribe.
- **If the leak is bad, tighten in this order:** (1) gate the fixes ("Your fix is in") for members, since the diagnosis is half-known already and the fix is what's worth paying for; (2) cut the free runs to 1, or hold the second until the email is confirmed; (3) a hard paywall.
- **Emailing people comes later,** when there's a stronger system for it. It will need consent (a plain line and a tick box at sign-up) and an unsubscribe link in every email. Not built.

## Not decided yet

- The cap numbers are fine for now.
- Tab storage was chosen for guests over memory only. A warning when closing the tab with an unsaved system isn't built (the browser can't tell a refresh, which is harmless, from a close).
- Whether the caps (cards per system) lift for paid, or only the number of saved systems. For now a signed-up account has no caps and one saved system.
