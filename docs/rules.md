# Meldia Flow rules (v1)

The rules for systems, components, connections and stats that we've settled on so far. They're implemented in the `/app` grid (`src/app/(app)/app/page.tsx`) unless noted. Shelved ideas are in [ideas.md](ideas.md).

## Controls

- **Pan the screen:** hold the middle mouse button (the scroll wheel) and drag, anywhere on the grid, over empty space or cards. It doesn't pan from the sidebar or Command Center.
- **Trackpad panning:** hold Space and drag with a normal click (the cursor becomes a hand). Space does nothing special while typing in a field.
- **Move components:** left click and hold on a card (or the Jumpstart Key) and drag. Buttons on cards keep their own clicks.
- **Select several components:** left click and drag on empty grid to draw a selection window; every component it touches is selected (blue outline). Shift+drag adds to the selection, Shift+click on a component adds or removes it. A plain click on empty grid, or Escape, clears it.
- **Move a selection:** drag any selected component and the whole selection moves together (one undo step).
- **Move around with the map:** left click and hold on the minimap and drag.
- **Zoom:** the scroll wheel.

## The system comes first

- **A system is required before anything else.** Until one exists, the Command Center's **+** list offers only **System**. Income, Expense and Saving unlock once there is one.
- **v1 has one system.** "Having a system" means its **Jumpstart Key** (the system card) is on the grid.
- **Once a system exists, the add list is the Command Center's default view** (the "Creation" tab). Sterling sits at the bottom with a hint for the next step.

## Creating a system

1. **+ → System** places a Jumpstart Key on the center marker (or beside existing cards, see Placement), and the view flies there and zooms in (1.2×).
2. The Command Center switches to **naming**. Each keystroke shows live on the key, with a blinking cursor.
3. **Done / Enter** turns the button green ("System created") for about 1.6s, then the name is saved.
   - Names can be up to 32 characters. A blank name becomes "Untitled System".
   - The left sidebar shows at most 15 characters, then "…".
4. **Cancel / Escape** while naming undoes the creation: the key is removed and nothing is saved.
5. The creation date is recorded and shown in the sidebar.

## Connections

- **Belonging to the system = connected to it.** A component is part of the system if it can be reached from the Jumpstart Key through connections. Links count in either direction, and so do chains (key → income → savings all count).
- **No automatic links, except system key ↔ income.** Every other link is made by the user.
- **Manual linking:** drag a card's connector orb and release it on another component (card or Jumpstart Key) to link the two.
  - Dropping on the card itself, on empty grid, or on two components that are already linked does nothing.
  - Income + expense: the income pays for the expense (red line, income → expense). An expense has one payer, so this replaces any other income link it had and sets its "Paid by".
  - Anything + the Jumpstart Key: a gold line from the key.
  - Income + saving: the income funds the saving (blue line, income → saving). One funder per saving; this sets its "Funded by".
  - Anything else: a line in the dragged card's color (green from income, red from expense, blue from saving).
- **Cutting links:** the scissors button in the Command Center's button column turns on cut mode. The cursor becomes scissors and the screen dims except for the connection lines. Hovering a line highlights it, and clicking cuts it. Cutting an income → expense link also sets that expense back to "General income". Escape or the button again ends cut mode.
- **Income connects to the system automatically:**
  - When a system is created, its key links to the first income card on the grid, if there is one.
  - When a new income card is finished (Done), it links to the key right away.
  - System links are drawn as gold lines.
- **Expenses connect through what pays for them, by the user's choice:**
  - Picking an income under "Paid by" (or linking the two by hand) links the expense to it with a red line (income → expense). It belongs to the system through the income.
  - "General income" makes no link, so the expense stays unlinked (and isn't deleted with the system) until the user links it.
  - Changing "Paid by" in Edit replaces the old link.
  - Deleting an income removes its links, so the expenses it paid for become unlinked.
- **The key's "Connected" number** is the count of components that belong to the system.

## Undo

- The Command Center's **Undo** button (or Cmd/Ctrl+Z outside a text field) steps back through board changes, up to 50.
- **Each of these is one step:**
  - Creating or editing an income or expense (counted once, at Done).
  - Creating a system (counted once naming finishes).
  - Deleting a component or the system (the whole cascade comes back together).
  - Making or cutting a link.
  - Each drag of a card or the Jumpstart Key.
- Cancelled creations and edits add nothing.
- Undo is off while something is being filled in (finish or cancel it first), and when there's nothing to undo.
- History lasts for the session; it's cleared on reload.

## Placement

- **New components never overlap.** A new component goes right next to an existing card, with an 80px gap. Every spot beside every card is tried (right, left, below, above, edge- or center-aligned), and the free one closest to the anchor wins.
- **Anchors:**
  - A new income goes beside the Jumpstart Key, since that's what it links to.
  - A new expense goes beside the first income, otherwise beside the Jumpstart Key.
  - A new system goes on the **center marker** (the middle of the whole space, shown as a small gray plus), or beside existing cards if that's taken.
  - With no better anchor, components start from the center marker too.
  - On an empty board, the component is centered on its anchor.
- The view then zooms in on the new component.

## Deleting

Deleting should never be easy to do by accident.

- **Deleting the system is a big deal:**
  - Its button (x in a dashed circle) sits across from the system name in the left sidebar. It's hidden while the name is still being typed.
  - Clicking it asks "are you sure?" and stresses that every connected component goes with it.
  - While the question is open, the key and every component that would be deleted glow red on the grid.
  - Confirming deletes the key, all connected components and their links. It can't be undone. Components not connected to the system stay.
- **Deleting a component** (income card trash button) takes two clicks. The first arms it (solid red for 3s), and the second deletes the card and its links.
- Drag-to-shred was designed, then shelved for v1 (see [ideas.md](ideas.md)).

## Income components

- **Creating:** + → Income places a new card beside the existing ones (see Placement) and zooms in (0.8×). The Command Center asks three questions, mirrored live on the card:
  1. Where does it come from? (source, up to 40 characters)
  2. How much is each paycheck?
  3. How often are you paid? (Weekly, Every 2 weeks, Twice a month, Monthly)
- **While being filled in,** the card's Edit, Delete and connector buttons are disabled. The Week / Month / Annual toggle still works, so amounts can be checked.
- **Done / Enter** in the amount field shows a green "Income added" for about 1.6s. A blank source becomes "Income". **Cancel / Escape** removes the card.
- **Amounts:**
  - Weekly amount = paycheck × paychecks per year ÷ 52 (52, 26, 24 or 12).
  - Week = the weekly amount, Month = a twelfth of the yearly amount (the same rule as expenses), Annual = weekly × 52. The "Last 7 / 30 / 365 days" label is just a label.
  - The card opens on **Month**.
- **The funnel follows what the income pays for, live.** It's a flat rectangle, with "—" ("Not known yet") for Take-home, After bills and Left over, until the board has an expense or a saving. From then on it reshapes as cards are added, edited or linked, with no need to run the system (`incomeShares` in `src/lib/flow/stats.ts`):
  - **Take-home** is the pay as entered (we don't ask about tax), so it's 100%.
  - **After bills** takes off the expenses and expense groups paid by this income.
  - **Left over** also takes off the savings it funds. It can go below zero, which shows in red, and the funnel narrows to a sliver.
  - Something "paid by" an income counts in full for it. Something on "General income" is shared between the incomes in proportion to what each brings in.
- The breakdown row (Income, Take-home, After bills, Left over) always shows.
- **Editing:** the card's **Edit** button reopens the same three questions with the saved answers filled in, and zooms in on the card. Changes mirror live. **Done** shows "Changes saved", and **Cancel / Escape** puts the card back exactly as it was (it isn't deleted). Only one thing is filled in at a time: Edit does nothing while another income or a system name is being entered.

## Expense components

- **Creating:** + → Expense places a new card (see Placement) and zooms in (1×). The Command Center asks:
  1. What is it? (name, up to 40 characters)
  2. How much is each payment?
  3. How often? (Monthly or Yearly; one-time expenses are out for v1)
  4. What kind of expense? (category: Housing, Utilities, Food, Transport, Subscriptions, Insurance, Debt or Other; starts on Other). Used to group spending in results.
  5. Paid by (optional). Only shown when there's an income. It lists each income plus "General income" (no specific one). It starts on General income, so no link is made unless the user picks an income.
- Answers mirror live on the card. While it's being filled in, the card's Edit, Delete and connector are disabled.
- **Done / Enter** shows a green "Expense added". A blank name becomes "Expense". **Cancel / Escape** removes a new card.
- **Editing:** same as income. Edit reopens the questions filled in, Done shows "Changes saved", and Cancel restores the card.
- **Deleting:** two clicks on the trash button, like income.
- **On the card:**
  - The amount is shown per month by default. A yearly expense is divided by 12, and the Month / Annual toggle flips to per year.
  - A small picture of its category (`CategoryIcon.tsx`) sits beside the name. A name that doesn't fit scrolls round in a loop. "Every year" shows only on a yearly expense.
  - "Paid by [income]", or "Paid by General income" when no specific income is picked.
  - "% of income" is the expense's monthly amount ÷ total monthly income, or "—" with no income.
  - The grid at the bottom is the whole income, and the red part of it is what the expense takes. On Month a heartbeat crosses it, stronger the bigger the share; on Annual the red part pulses.
- **Compact / Expand** (small text on the card) switches between the full card and a small one: picture, name, amount, share and a thin strip of the grid. The small one keeps the connector; editing, deleting, the category and who pays are on the full card. The size is saved with the board and can be undone. New cards are full size, and expanding one can overlap a close neighbour.

## Expense groups

- **Picking Expense** in the add list first asks: **Single expense** (its own card, like rent) or **Group of expenses** (many small costs in one card, like subscriptions). Back returns to the list.
- **Creating a group:** the new card goes beside the first income (or the Jumpstart Key / center marker) and the view zooms in. The Command Center asks:
  1. What's the group called? (blank becomes "Expenses")
  2. What kind of expenses? (category; starts on Subscriptions)
  3. The expenses: one basic line each (name, amount, /mo or /yr), with **+ Add expense** (or Enter in an amount) for the next line and ✕ to remove one. Empty lines are dropped at Done.
  4. Paid by (optional), like a single expense.
- A running monthly total shows next to Done. Everything mirrors live on the card; its buttons and connector are disabled meanwhile. Done shows "Expenses added" (or "Changes saved"); Cancel / Escape removes a new group or restores an edited one.
- **Amounts:** each line is entered as it's paid; the card converts both ways (yearly ÷ 12 for a month, monthly × 12 for a year). Yearly lines get a small "yearly" tag.
- **On the card:** the same picture, share of income and grid as a single expense, for the whole group, with a table of the lines in between (first 5 show, the rest scroll with a hidden scrollbar and a chevron hint). The heartbeat has three pulses. With fewer than 5 lines the card is shorter.
- **Compact / Expand** works like a single expense's; the small card says how many expenses are in it.
- **Links and stats:** a group links and counts like a single expense (red "Paid by" line, one expense component in the stats).

## Savings components

- **Creating:** + → Saving places a new card beside the first income (or the Jumpstart Key / center marker) and zooms in (1×). The Command Center asks:
  1. What is it? (name, up to 40 characters)
  2. How much do you put in each time?
  3. How often? (Weekly, Every 2 weeks, Monthly or Yearly; weekly and every 2 weeks match saving per paycheck)
  4. What's it for? (Emergency, Goal, Retirement or General; starts on General). Lets results give advice.
  5. Goal amount (optional).
  6. Funded by (optional). Only shown when there's an income. Lists each income plus "General income", and starts on General income.
- Answers mirror live on the card; its buttons and connector are disabled meanwhile. Done shows "Saving added" (or "Changes saved"); a blank name becomes "Saving". Cancel / Escape removes a new card or restores an edited one.
- **On the card:**
  - The contribution per month, with the Month / Annual toggle. For savings **a month is four weeks**, because that's how people set their contributions: weekly × 4, every 2 weeks × 2, monthly × 1, yearly ÷ 12. (Income and expenses still use 52 ÷ 12, so a weekly paycheck is 4.33 weeks a month.) Annual is the month times 12.
  - "% of income" = monthly contribution ÷ total monthly income.
  - "Funded by [income]" (or "General income").
  - A small blue pixel picture for each purpose. Long names scroll.
  - The goal with "N months to go at this rate" (goal ÷ monthly contribution, no balance needed). From 24 months on it's in years ("About 2.5 years").
  - The orb fills with how much of the goal one year of saving covers ("40% of goal in a year"), up to 100% ("within a year"). It isn't progress: what's already saved is never asked. With no goal it fills with the share of income and has no words.
  - The filled part has shooting stars on Month and fireworks on Annual.
  - **Compact / Expand** works like an expense's; a strip of squares stands in for the orb.
- **Links:** picking a "Funded by" income, or dragging an income and a saving together, links them with a blue line (income → saving), one funder per saving. Cutting that line sets it back to General income. Deleting is two clicks.

## Sidebar stats

- **With no system:** "No system yet", Date created "—", Health 0%, and every count 00.
- **With a system:**
  - **# of components:** income, expense, checking and savings cards. The Jumpstart Key isn't counted.
  - **# of connections:** all links on the grid.
  - **Unlinked components:** components with no link at all.
  - **Type table:** counts for Income, Checking, Savings and Expenses.
  - **Health** is 25% for each of:
    1. A system exists.
    2. At least one income.
    3. At least one expense.
    4. Every component is linked.
- **Sterling's next step,** first that applies:
  1. No income → add an income.
  2. No expense → add an expense.
  3. Loose components → connect them.
  4. Otherwise → "Looking good."

## Not decided or built yet

- What happens to income added while no system exists (not possible today, because a system is required first).
- How take-home, bills and left over are worked out from connections.
- The Results tab: what counts as a problem and how it's shown. See [results.md](results.md).
