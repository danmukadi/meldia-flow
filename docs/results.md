# Results: what counts as a problem

What the Results tab shows after a run. It's worked out from the board by `analyze` in `src/lib/flow/results.ts` (plain TypeScript, no React), and shown by `ResultsPanel.tsx`, `SolutionDetail.tsx` and `board/SuggestedEdit.tsx`. The thresholds are in `GUIDES` at the top of `results.ts`, and they're ours to change.

## How it's built

`analyze(board)` returns everything the tab needs: a **kind** (`empty`, `overspending`, `plan` for a plan that doesn't fit, or `fits`), the monthly numbers, up to three **problems**, up to three things that are **working** (only when it adds up), and up to three **solutions**.

- **Kind:** `empty` when there's no income or nothing going out. `overspending` when the bills alone are more than the income. `plan` when the bills fit but bills plus planned savings don't. Otherwise `fits`. Differences under 50 cents count as rounding.
- **Everything counts,** linked or not. Cards that aren't connected are flagged as loose ends.
- **Problems found today:** a category past its guide (Housing 35%, Debt 15%, Subscriptions 10%), one bill over 30% of income (categories with their own guide are judged by that guide instead), low saving (under 10%, only said once the plan adds up), and loose ends. They're ordered warnings first, then by how many dollars past the guide.
- **Working:** left over of at least 5% of income, saving at 10% or more, the largest bill under 30%, and everything connected.
- **Fixes** (see "Fix rules" below) are produced as data: a button text, the card to show as a suggested copy, an `apply(board)` function that makes the change, the improved month, and the costs. The ghost preview and the income funnel read from `apply`, so they show the same numbers the sidebar does.
- **Wording:** each kind has its own headline and explanation in `ResultsPanel.tsx`, with the numbers filled in from the analysis.

## The idea

- **The shortfall is the symptom.** "Income isn't enough for your lifestyle" is the same thing as a shortfall, so it isn't its own cause.
- **The causes are listed under it.** They're what drives the shortfall, ranked by dollars.
- **A problem is a measurable rule.** Each one has a test, a threshold, a dollar amount, a severity and a plain sentence. That's what lets us rank them and fill in "Top issue". "Too many subscriptions" is too loose; "subscriptions take more than 10% of income" can be checked.

## Before the first run

The Results tab starts as a default screen: Sterling in the middle, and a checklist of what it takes to get results (`ResultsStart.tsx`). The steps tick themselves off as the board gets ready:

1. Create your system
2. Add an income
3. Add an expense
4. Press Run system

The first run replaces it with the results (with the intro). The run isn't saved, so after a page reload the checklist shows again until the system is run.

## Layout

1. **Top issue:** the highest-severity problem, in one sentence ("You're $120 short each month").
2. **Here's what your finances show:** the monthly breakdown (income, expenses, savings, left over).
3. **What's driving it:** the problems, most serious first, each with its dollar amount and share of income.

When there's a shortfall, the problems listed are the biggest contributors ranked by dollars, because the user wants to know what to cut. When there's no shortfall, they're about resilience (a thin margin, no emergency saving).

4. **Solutions:** buttons for ways to close the gap (see below).

## Solutions

A diagnosis alone isn't enough: a user's lifestyle is their lifestyle, and "you spend over 35% on housing" doesn't help someone who won't move. So v1 also helps improve the system, lightly.

- **Size the gap, then offer ways to close it.** The tab states the gap ("$120 short, about 3% of income") and offers a few options, each showing how much of the gap it closes. It never says "spend less".
- **Order them by how little they change the user's life.** Moving savings around, small trims to flexible items and adding income come first. Big changes to fixed costs come last, and only show if the smaller ones can't cover the gap.
- **Show the trade-offs plainly.** Pausing savings closes the gap but costs future security, and the page says so.
- **Each solution is a button.** Clicking one shows the suggested edit on the grid and the details in the sidebar:
  - **On the grid:** the view flies to the card it would change. That card is dimmed, and a copy with the edit sits beside it, marked "Suggested", with an arrow between them.
  - **In the sidebar:** the Results tab swaps to that solution's page: a short description of why it would help, the month before and after, and what it costs. Back or Escape returns to the results and removes the suggestion from the grid.
  - We tried the sidebar expanding over the whole page first, and chose this instead.
- **Light, not deep.** It's simple sums on the cards the user built, in line with "no deep simulation" in v1.

Code: `ResultsPanel.tsx` (the buttons), `SolutionDetail.tsx` (the sidebar page) and `board/SuggestedEdit.tsx` (the grid preview). A fix only appears when the board has something it can change (a saving to pause, a flexible expense to trim, an income to raise), and the preview shows the card it actually changes.

Ideas not decided yet:
- **Keep as is:** a way to mark an expense as fixed, so the tab stops suggesting changes to it and works around it. It would need one new field on expenses.
- **Benchmarks as context:** the "35% guide" would be shown as context ("Housing is your biggest piece, so small changes here go furthest") instead of as a warning.

## Rules now, AI later

There are endless reasons a system can be in bad shape, so we can't code for every situation. But the ways to fix it are few: every fix changes one component's amount or how often it's paid, or removes it. So the fixes are coded once, in general form, and work on any board:

- **Cut a saving** by some amount.
- **Trim an expense or expense group** by some percent.
- **Raise an income** by some amount.

The situations only decide *which* fix to suggest and how to explain it:

- **The app always does the math.** The shortfall, the shares of income and every before/after come from the cards. An AI is never trusted with numbers.
- **v1: a small rule set picks the fix** (the problems below, and the fix rules once we settle them). Nothing rare gets special code.
- **Later: an AI covers the long tail.** It looks at the whole system and proposes fixes the rules wouldn't think of ("your two streaming services overlap"), and writes the explanation in Sterling's voice.
- **A solution is data:** the card to change, the new values and the trade-offs. The ghost preview and the sidebar page only read that, so a rule or an AI can produce one with no change to the design. The app re-runs the numbers on whatever an AI proposes, so a wrong figure never reaches the screen.
- **For the AI later:** the user's finances go to an AI service, so it needs their clear consent, and names should be left out where possible. It costs money per run, so it fits behind the paid plan better than the free first run. It takes seconds, so the Run animation would cover for it.

## Problems the cards can already detect

| Problem | Test | Severity |
|---|---|---|
| **Shortfall** | Everything going out (expenses and savings) is more than comes in | Critical |
| **Savings plan too big** | Bills fit within income, but bills plus the planned savings don't | Critical, with its own calmer message: not a loss, the plan is bigger than the income |
| **Thin margin** | Left over is under about 5% of income | Warning |
| **One category too big** | Housing over about 35% of income, Debt over about 15%, Subscriptions over about 10% | Warning |
| **One expense dominates** | A single expense is over about 30% of income | Warning |
| **Subscription sprawl** | An expense group has many lines (8 or more) | Notice |
| **Not saving** | No savings, or under 10% of income | Notice |
| **No emergency saving** | No saving with the Emergency purpose | Notice |
| **Loose ends** | Unlinked components, or an income that pays for nothing | Info |

The percentages are common rules of thumb, not facts.

## Fix rules (v1)

Settled. We'll patch them later from what we learn once real people use it.

**With a shortfall,** up to **three** solutions, always in this order (least change to how the user lives first):
1. **Pause savings.** Cut savings by the gap, never below $0. It takes from the least urgent first: General, then Goal, then Retirement, then Emergency last. If the savings can't cover the gap, it covers what it can and says so.
2. **Trim flexible spending.** Trim the same percent off each flexible expense until the gap is closed, with a ceiling of **20%** on any one item.
3. **Earn more.** Raise income by exactly the gap. This always closes it.

**Flexible and fixed spending:**
- **Flexible:** Subscriptions, Food, Transport and Other.
- **Fixed:** Housing, Utilities, Insurance and Debt. These are only suggested as a last resort, when nothing else closes the gap.
- Food and Transport aren't always flexible. For v1 we're allowing it and not being more specific.

**When no single fix closes the gap,** show the closest single fix and what's left over. Combining fixes ("pause $60 and trim $60") can come later.

**With no shortfall,** the fixes are small suggestions: build an emergency saving, raise a low savings rate, or connect loose cards.

## Sterling presents the solutions

A mascot can say these things in a friendlier tone than a table can, so Sterling is the one who introduces the results and each solution, in his own voice (the numbers still come from the app). His face follows the news: worried when the user is overspending, calm when only the plan doesn't fit, happy when things are fine. Not designed yet.

## What a system is judged by (v1)

A bad system is a bad system, but "good" also depends on what the person wants. So there are three levels, and goals only matter on the third:

1. **Does it add up?** No goals needed. Does the system contradict itself: spending more than comes in, planning to save money that isn't there, income that pays for nothing? This is the top issue's level, and it holds whatever the user's goals are.
2. **Does it hold up?** Widely true rules of thumb for almost any goal: a buffer for emergencies, no single bill swallowing the income. They depend on assumptions, so they're shown as a "usual guide" and never as a verdict.
3. **Does it get them where they want to go?** The standard is the user's own target (for example "$10,000 in 18 months"). We don't ask for a goal date or a priority, so **v1 doesn't judge this level**. It only states the math neutrally ("at this rate, 34 months"), as the pause-savings fix does.

What follows for v1:
- Judge levels 1 and 2, and describe level 3 without scoring it.
- Anything that assumes a goal is worded softly. "You're saving 7%" says "Many aim for about 10%. Your goals set yours."
- **Two kinds of "short",** worded differently. Overspending (bills alone are more than income) is a real loss: "You're spending $X more than you earn", and the gap has to come from savings or credit. A plan that doesn't fit (bills fit, but bills plus planned savings don't) is no loss: "Your plan is $X more than you earn", and the user can save $Y of the $Z they planned.
- Later, real goal-based judging could start with one question when creating a system, such as "What's this system for?" (get by comfortably, build savings, pay off debt), changing which issues show up and how they rank.

## A system that works

"Good" would imply we know the user's goals, so we say a system **works**. In v1 that means:

1. **Complete:** it has an income and at least one expense. Savings are optional.
2. **Connected:** every card is linked, with no loose ends.
3. **Adds up:** what goes out, savings included, is no more than comes in.
4. **Leaves some room:** there's a little left over, not a razor-thin margin.
5. **Has a buffer:** some saving, ideally an emergency one.
6. **Nothing dominates:** no single bill or category is far above its usual guide (soft).

It's about whether the system works, not whether it's the best plan: that depends on goals, which v1 doesn't judge.

- **Health is not the same as working.** The sidebar's Health score only measures 1 and 2 (complete and connected). A system can be 100% healthy and still not add up. Health says the map is well drawn, and the Results say whether the plan works.
- **The Results needs a version for this case,** not only for problems. When nothing is wrong, the top issue becomes "All clear / Your system works.", Sterling is happy, and the cards show what's working (the same card layout, with a green "Good" dot). A small next step, such as putting the leftover to use, could follow. It now shows whenever a board adds up.
- **Seeing it:** build a board that adds up (income above the bills and savings together). There's no preview button anymore.

## Where v1 sits, and how it grows

v1 is the **base level: help the user build a working system.** The rules judge whether it adds up and holds up, and offer light fixes. We test this without AI first and validate it, rather than building something smarter on a guess.

- **Why rules first:** the rules layer is the foundation AI needs anyway (the app works out the numbers, and every fix is the same data shape the ghost preview reads). With fixed rules, when someone ignores a fix or abandons a system we know which rule or screen caused it. It costs nothing to run and sends no financial data anywhere. It also shows what to personalize, instead of guessing.
- **The ladder:**
  1. **Base (v1):** the rules judge levels 1 and 2 (see above) and offer up to three light fixes.
  2. **Goals:** ask what the system is for, and judge level 3: does it get the user where they want to go?
  3. **AI personalization:** finds fixes the rules wouldn't think of and explains them in Sterling's voice. The app still checks every number.
- **What validation should answer:**
  - Do people finish building a system, and how far do they get?
  - Do they run it, and do they come back to it? Do they return on their own, and what do they come back to do? (See "Replay value" in [ideas.md](ideas.md).)
  - Which fixes do they open, and does anyone go on to make the change?
  - Which problems show up most, and which never do?
  - Do the results match people's own sense of their situation?
- **Feedback loop (to design):** feedback is the point of v1, so a way to collect it goes into the trial. Not designed yet. The first thing to settle is where it appears (for example, on the results themselves, and at the end of the trial) and how light it is.
- **The rules will sometimes miss someone's situation** and feel generic. That's expected, and it's what the feedback is for: we learn which rules to change before adding anything smarter.

## Open decisions

- **Does "short" count savings?** Yes, and the wording splits by cause: overspending versus a plan that doesn't fit (see above). All three wordings are written (overspending, a plan that doesn't fit, and it works).
- **Starting list of problems for v1:** Shortfall, Category too big, One expense dominates, Not saving and Loose ends. Subscription sprawl and Thin margin can follow.
- **Sterling's wording and expressions** for each result and solution.
- **Monthly only for now.** The cards switch between month and year, so a toggle is possible later.
- **Unlinked components count in the totals** and are flagged as loose ends.
