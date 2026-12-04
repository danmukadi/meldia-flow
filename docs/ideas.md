# Saved ideas

Ideas we liked but shelved for later.

## Paper shredder delete strip

- **What:** a gray strip peeking out from under the bottom of the Command Center (the right-side panel on `/app`), drawn like the mouth of a paper shredder: a "Drop here to shred" + trash icon row, with a dark slot with cutter teeth under it. Users would drop a component card onto it to delete it.
- **Why shelved (v1):** drag-to-delete makes accidental deletes too easy.
- **If it comes back:** pair it with an "Undo" toast so a slip is recoverable. Light the slot up while a card is dragged over it.
- **Code:** the design is saved, unused, in `src/components/app/ShredderStrip.tsx` (usage notes at the top of the file).
- **v1 alternative:** Delete in the card's "More options" (`⋯`) menu, plus a short "Deleted · Undo" toast.

## Replay value for Flow

- **The question:** Meldia Afford has natural replay value, because every purchase is a new decision. Flow is about planning, so there's no new question each time. Its loop is state-driven: the system is the asset, and it changes only when life changes. People should come back when something changes, and for a check-in on a schedule, not often.
- **Ideas for later** (nothing is built):
  - **What-ifs on the same engine:** "What if rent goes up $200?" or "What if I take this raise?" Fixes already preview a change on the grid and show the new numbers, so this reuses `analyze` and `apply`.
  - **Then versus now:** compare the system now with an older saved one, to show progress. It gives saving a reason beyond keeping a copy.
  - **A monthly check-in:** one light prompt to review the system.
  - **A bridge to Afford (the strongest one):** Flow knows the monthly left-over, and Afford answers "can I afford this?" Afford gets sharper with Flow's numbers, and each Afford question is a reason to keep the Flow system current.
- **Pricing tension:** $9 a month is a subscription for something many people may open only a few times a year. The $79 yearly plan fits that rhythm better. Worth watching in the trial feedback (see [pricing.md](pricing.md)).
- **What to validate first, before building any of it:** do people come back on their own, and what do they come back to do? That should decide which idea, if any, comes first.

## Win-back emails (later)

Once there's a stronger system for it: use the emails of free accounts to catch people who fell out of the loop and find out why (a short question, an automatic nudge to come back when a month turns over). Needs consent at sign-up (a plain line and a tick box) and an unsubscribe link in every email. See "Known loophole" in [funnel.md](funnel.md).
