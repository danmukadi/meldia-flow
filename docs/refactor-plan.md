# Refactor plan: organizing the app

`src/app/(app)/app/page.tsx` is about 2,850 lines: every piece of state, all the money math, the grid, the sidebar, the Command Center and all of its forms live in one file. This plan splits it up without changing how anything looks or works, then adds the backend.

## Principles

- **No behavior changes while refactoring.** Each phase ends with the app working exactly as before (type check, lint and a click-through).
- **Pure logic in plain TypeScript**, React only in components. Money math, linking rules, stats and placement don't need React, so they become plain functions that are easy to test and can run on the client or the server.
- **"Backend" means two different things, and they move separately:**
  1. **Calculations.** The light math the cards show live (monthly amounts, "% of income", stats) stays instant on the client but lives in a shared `lib`. The heavy part, **running the system** (results and recommendations), runs on the server through a Next.js Server Function.
  2. **Storage.** Today everything is saved in the browser (localforage). Moving it to a database needs a database and sign-in, which is its own decision (the main Meldia project already uses Supabase).

## Target structure

```
src/
  lib/flow/                 pure TypeScript, no React, usable on client and server
    types.ts                IncomeFlow, ExpenseFlow, ExpenseGroupFlow, SavingFlow, Connection, Board
    constants.ts            card sizes, link colors, zoom levels, timings
    money.ts                monthly conversions for every kind, totals, formatCurrency
    graph.ts                what belongs to the system (reachable from the key), unlinked, linking rules
    stats.ts                sidebar stats, health, Sterling's next step, canRunSystem
    placement.ts            findFreeSpot
  server/                   server-only
    results.ts              running the system: monthly net, savings rate, spend by category,
                            emergency coverage, goal timelines, recommendations
    actions.ts              'use server' functions the app calls (runSystem; later save/load)
  app/(app)/app/
    page.tsx                thin: wires the hooks and components together
  components/app/
    board/                  the grid
      BoardCanvas.tsx       dot grid, center marker, marquee, cut-mode overlay
      ConnectionLines.tsx   the curved links (normal and cut mode)
      Minimap.tsx
      DeleteSystemGlow.tsx  red outlines while confirming a system delete
    sidebar/
      LeftSidebar.tsx       tabs, slide-out, logo tab
      SystemSummary.tsx     currently active, date, delete system + confirm
      SystemStats.tsx       health, counts, type table
      SavedSystems.tsx
      ResultsPanel.tsx      (new) results from running the system
    command-center/
      CommandCenter.tsx     the draggable panel: strip, button column, content
      StatusStrip.tsx       loader, Ready/Thinking/Analyzing, reset position
      ButtonColumn.tsx      Add, Cut, Undo, Save System
      AddList.tsx           search list + Sterling tip + Run system
      ExpenseKindPicker.tsx
      forms/                SystemNamingForm, IncomeForm, ExpenseForm, ExpenseGroupForm, SavingsForm
  hooks/
    useBoard.ts             all board data in one reducer (add, update, delete, link, cut, move),
                            undo history, saving to storage
    useViewport.ts          pan, zoom, clamp, flyTo, middle-button and Space panning
    useSelection.ts         marquee, multi-select, group drag
    useEditing.ts           which card is being filled in, its form state, Done/Cancel rewards
```

## Phases

1. ✅ **Pull out the pure logic.** (done) Move types, constants, money math, the linking rules, stats and placement into `src/lib/flow`. The cards and the page import them instead of keeping their own copies (monthly conversions currently live in three card files plus the page). No visible change.
2. ✅ **One source of truth for board data.** (done: `src/hooks/useBoard.ts` holds the board as one object with per-field setters; per-action reducer steps can come with phase 3) Replace the separate state lists (incomes, expenses, groups, savings, connections, the key) with a single `useBoard` reducer. Undo becomes "store the previous board", and saving to storage becomes one effect instead of six.
3. ✅ **Pull out the hooks.** (done: `useViewport`, `useSelection`, `useDraggablePanel`, `useCutMode`, and one shared `useCardEditor` for every card's create/edit flow; board changes are pure functions in `src/lib/flow/actions.ts`, positions and line shapes in `geometry.ts`) Viewport (pan/zoom/flyTo), selection and drag, and the form-editing flows.
4. ✅ **Split the screen into components.** (done: `board/` CenterMarker, ConnectionLines, CutOverlay, Minimap; `sidebar/LeftSidebar`; `command-center/` StatusStrip, ButtonColumn, AddList, ExpenseKindPicker, CommandCenterIdle and `forms/` for system naming, income, expense, expense group and savings. `page.tsx` is ~840 lines, mostly the wiring between hooks and components and the card renders.) Minimap, connection lines, left sidebar, Command Center and each form become their own files. `page.tsx` ends up as a short file that composes them.
5. **Results on the server.** `runSystem` sends the board to a Server Function in `src/server/actions.ts`. It computes the results in `src/server/results.ts` and returns them, and the **Results** tab shows them. Per the Next.js docs, Server Functions are reachable by direct POST, so every one validates its input (and, once there's sign-in, checks the user).
6. **Storage on the server** (needs decisions first: which database, and sign-in). The `useBoard` save/load swaps from localforage to Server Functions. Because phase 2 put all saving in one place, it's a contained change.

## Findings so far

- ✅ **Monthly conversions now agree.** Income's monthly figure was a 30-day month (weekly ÷ 7 × 30) while expenses and savings used a twelfth of a year, so "% of income" read ~1% high. Fixed: income now uses a twelfth of a year too (`monthlyIncomeOf` in `src/lib/flow/money.ts`), and the income card's Week / Month / Annual amounts come from `incomeForPeriod`.

## Also worth adding

- **Tests for `lib/flow`.** The money math and linking rules are pure functions, so a small test suite (e.g. Vitest) can lock them down before the results build on them.
- **Known issues to fix along the way:** the minimap's "refs during render" lint error, and the sidebar logo images missing from `public/` (the logo work).
