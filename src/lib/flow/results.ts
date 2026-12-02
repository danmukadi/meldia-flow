// What a run finds: whether the plan adds up, what's pulling on it, what's
// working, and light fixes. Pure TypeScript, no React, so it can move to the
// server later. The rules are in docs/results.md; the numbers they use are in GUIDES.

import { formatDollars, monthlyExpense, monthlyIncomeOf, monthlySaving } from './money'
import { unlinkedCount } from './graph'
import { groupMonthlyTotal, monthlyIncomeTotal } from './stats'
import type { Board, ExpenseCategory, SavingsPurpose } from './types'

// --- The rules' numbers ---

// "Usual guides": shares of income. They're rules of thumb, shown as awareness
// and never as a verdict.
export const GUIDES = {
  category: { Housing: 35, Debt: 15, Subscriptions: 10 } as Partial<Record<ExpenseCategory, number>>,
  singleExpense: 30, // no one bill over this much of income
  savingsRate: 10, // many aim for about this much
  margin: 5, // left over after everything, at least about this much
  trimCap: 20, // a fix never trims an expense by more than this percent
}
// Spending that can usually be eased without changing how someone lives. Housing,
// utilities, insurance and debt are fixed, so no fix touches them.
const FLEXIBLE: ExpenseCategory[] = ['Subscriptions', 'Food', 'Transport', 'Other']
// Where a fix takes savings from first: the least urgent purpose to the most.
const PAUSE_ORDER: SavingsPurpose[] = ['General', 'Goal', 'Retirement', 'Emergency']
const MAX_SHOWN = 3
const TOLERANCE = 0.5 // dollars: smaller differences are rounding, not a gap

// --- What comes out ---

export type ResultsKind =
  | 'empty' // nothing to read yet: no income, or nothing going out
  | 'overspending' // the bills alone are more than the income: a real loss
  | 'plan' // the bills fit, but the bills plus the planned savings don't
  | 'fits' // it adds up

export type Tone = 'income' | 'expense' | 'saving' | 'system'

// One finding, laid out like the cards on the grid. `bar` draws the share of
// income against its guide (0 to `scaleMax`); null for findings without one.
export interface Finding {
  kind: string // the small label: "Spending", "Saving"...
  tone: Tone
  name: string
  tag: 'Warning' | 'Notice' | 'Good'
  big: string
  unit: string
  facts: string[]
  guideText: string
  bar: { share: number; guide: number; scaleMax: number } | null
  weight: number // how far past its guide, in dollars: orders the list
}

export interface SolutionCost {
  label: string
  from?: string
  to: string
}

// A light fix: one change to the board, with what it improves and what it costs.
export interface Solution {
  id: 'pause-savings' | 'trim-spending' | 'earn-more'
  label: string // what kind of change: Savings, Spending, Income
  button: string
  title: string
  why: string
  closes: number // dollars a month of the gap it closes
  target: 'saving' | 'expense' | 'group' | 'income' // the card shown as a suggested copy
  ghostId: string
  apply: (board: Board) => Board // the board with the fix made
  after: { income: number; bills: number; savings: number } // a month once it's made
  costs: SolutionCost[]
  note: string
}

export interface Analysis {
  kind: ResultsKind
  // a month of the system, in dollars
  income: number
  bills: number
  savings: number
  out: number // bills plus savings
  leftOver: number // income minus out: below 0 when it doesn't add up
  loose: number // cards that aren't connected to anything
  problems: Finding[] // what's pulling on the plan (up to three)
  working: Finding[] // what's working, when it adds up (up to three)
  solutions: Solution[] // light fixes, when it doesn't add up (up to three)
}

// --- Working it out ---

const round2 = (n: number) => Math.round(n * 100) / 100
const share = (part: number, of: number) => (of > 0 ? (part / of) * 100 : 0)
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`
const money = formatDollars

// A month of a board: income, bills (expenses and groups) and savings.
export function monthTotals(board: Board) {
  const income = monthlyIncomeTotal(board)
  const bills =
    board.expenseFlows.reduce((sum, c) => sum + monthlyExpense(c.amount, c.frequency), 0) +
    board.expenseGroups.reduce((sum, g) => sum + groupMonthlyTotal(g), 0)
  const savings = board.savingFlows.reduce((sum, c) => sum + monthlySaving(c.amount, c.frequency), 0)
  return { income, bills, savings }
}

// How far a bar runs, so the share and its guide both sit comfortably on it.
const barScale = (value: number, guide: number) => Math.max(guide * 2, Math.ceil((value * 1.25) / 5) * 5)

const bar = (value: number, guide: number) => ({ share: value, guide, scaleMax: barScale(value, guide) })

const TAG_ORDER: Record<Finding['tag'], number> = { Warning: 0, Notice: 1, Good: 2 }

function findProblems(board: Board, kind: ResultsKind, income: number, savings: number): Finding[] {
  const found: Finding[] = []

  if (income > 0) {
    // Spending by category: one finding for each category past its guide.
    const byCategory = new Map<ExpenseCategory, { total: number; count: number }>()
    const add = (category: ExpenseCategory, total: number, count: number) => {
      const entry = byCategory.get(category) ?? { total: 0, count: 0 }
      byCategory.set(category, { total: entry.total + total, count: entry.count + count })
    }
    board.expenseFlows.forEach((c) => add(c.category ?? 'Other', monthlyExpense(c.amount, c.frequency), 1))
    board.expenseGroups.forEach((g) => add(g.category, groupMonthlyTotal(g), g.items.length))

    byCategory.forEach(({ total, count }, category) => {
      const guide = GUIDES.category[category]
      const pct = share(total, income)
      if (guide === undefined || pct <= guide) return
      found.push({
        kind: 'Spending', tone: 'expense', name: category, tag: 'Warning',
        big: `${Math.round(pct)}%`, unit: 'of your income',
        facts: [`${money(total)} a month`, plural(count, 'expense')],
        guideText: `About ${guide}% or less`,
        bar: bar(pct, guide),
        weight: total - (income * guide) / 100,
      })
    })

    // One bill that's a big share of income by itself. Categories with their own
    // guide (housing, debt, subscriptions) are judged by that guide instead.
    board.expenseFlows.forEach((c) => {
      if (GUIDES.category[c.category ?? 'Other'] !== undefined) return
      const monthly = monthlyExpense(c.amount, c.frequency)
      const pct = share(monthly, income)
      if (pct <= GUIDES.singleExpense) return
      found.push({
        kind: 'Expense', tone: 'expense', name: c.name || 'Expense', tag: 'Warning',
        big: `${Math.round(pct)}%`, unit: 'of your income',
        facts: [`${money(monthly)} a month`, 'One bill'],
        guideText: `No single bill over about ${GUIDES.singleExpense}%`,
        bar: bar(pct, GUIDES.singleExpense),
        weight: monthly - (income * GUIDES.singleExpense) / 100,
      })
    })

    // Saving little: only worth saying once the plan adds up.
    const savingPct = share(savings, income)
    if (kind === 'fits' && savingPct < GUIDES.savingsRate) {
      found.push({
        kind: 'Saving', tone: 'saving', name: savings > 0 ? 'Your savings' : 'No savings yet', tag: 'Notice',
        big: `${Math.round(savingPct)}%`, unit: 'of your income',
        facts: [savings > 0 ? `${money(savings)} a month` : 'Nothing set aside'],
        guideText: 'Many aim for about 10%. Your goals set yours.',
        bar: bar(savingPct, GUIDES.savingsRate),
        weight: (income * GUIDES.savingsRate) / 100 - savings,
      })
    }
  }

  // Cards that aren't connected to anything.
  const loose = unlinkedCount(board)
  if (loose > 0) {
    found.push({
      kind: 'System', tone: 'system', name: 'Loose ends', tag: 'Notice',
      big: String(loose), unit: loose === 1 ? 'card not connected' : 'cards not connected',
      facts: ['Linking them makes them count'],
      guideText: 'Every card connected',
      bar: null, weight: 0,
    })
  }

  return found.sort((a, b) => TAG_ORDER[a.tag] - TAG_ORDER[b.tag] || b.weight - a.weight).slice(0, MAX_SHOWN)
}

function findWorking(board: Board, income: number, savings: number, leftOver: number): Finding[] {
  const found: Finding[] = []
  const marginPct = share(leftOver, income)
  if (marginPct >= GUIDES.margin) {
    found.push({
      kind: 'System', tone: 'system', name: 'Left over', tag: 'Good',
      big: `${Math.round(marginPct)}%`, unit: 'of your income',
      facts: [`${money(leftOver)} a month`, 'After bills and savings'],
      guideText: `A margin of about ${GUIDES.margin}% or more`,
      bar: bar(marginPct, GUIDES.margin), weight: 0,
    })
  }
  const savingPct = share(savings, income)
  if (savings > 0 && savingPct >= GUIDES.savingsRate) {
    found.push({
      kind: 'Saving', tone: 'saving', name: 'Your savings', tag: 'Good',
      big: `${Math.round(savingPct)}%`, unit: 'of your income',
      facts: [`${money(savings)} a month`],
      guideText: 'Many aim for about 10%. Your goals set yours.',
      bar: bar(savingPct, GUIDES.savingsRate), weight: 0,
    })
  }
  const biggest = [...board.expenseFlows].sort(
    (a, b) => monthlyExpense(b.amount, b.frequency) - monthlyExpense(a.amount, a.frequency),
  )[0]
  if (biggest) {
    const monthly = monthlyExpense(biggest.amount, biggest.frequency)
    const pct = share(monthly, income)
    if (pct <= GUIDES.singleExpense) {
      found.push({
        kind: 'Expense', tone: 'expense', name: biggest.name || 'Expense', tag: 'Good',
        big: `${Math.round(pct)}%`, unit: 'of your income',
        facts: [`${money(monthly)} a month`, 'Your largest bill'],
        guideText: `No single bill over about ${GUIDES.singleExpense}%`,
        bar: bar(pct, GUIDES.singleExpense), weight: 0,
      })
    }
  }
  const cards = board.incomeFlows.length + board.expenseFlows.length + board.expenseGroups.length + board.savingFlows.length
  if (cards >= 2 && unlinkedCount(board) === 0) {
    found.push({
      kind: 'System', tone: 'system', name: 'Connected', tag: 'Good',
      big: String(cards), unit: 'cards, all connected',
      facts: ['Every dollar has a job'],
      guideText: 'Every card connected',
      bar: null, weight: 0,
    })
  }
  return found.slice(0, MAX_SHOWN)
}

// --- The fixes ---
// Every fix changes one thing: an amount on a card. They're offered in this
// order, the one that changes the way someone lives the least first.

// Pause some savings, from the least urgent saving first.
function pauseSavings(board: Board, gap: number, overspending: boolean, t: ReturnType<typeof monthTotals>): Solution | null {
  const ordered = board.savingFlows
    .map((c) => ({ c, monthly: monthlySaving(c.amount, c.frequency) }))
    .filter((x) => x.monthly > 0)
    .sort((a, b) => PAUSE_ORDER.indexOf(a.c.purpose) - PAUSE_ORDER.indexOf(b.c.purpose))
  if (ordered.length === 0) return null

  let remaining = gap
  const cuts = new Map<string, number>() // saving id -> dollars a month taken off
  for (const { c, monthly } of ordered) {
    const cut = Math.min(monthly, remaining)
    if (cut > 0) cuts.set(c.id, cut)
    remaining -= cut
  }
  const closes = gap - remaining
  const first = ordered.find((x) => cuts.has(x.c.id))!
  const apply = (b: Board): Board => ({
    ...b,
    savingFlows: b.savingFlows.map((c) => {
      const cut = cuts.get(c.id)
      if (cut === undefined) return c
      const monthly = monthlySaving(c.amount, c.frequency)
      return { ...c, amount: round2(c.amount * (1 - cut / monthly)) }
    }),
  })
  const after = monthTotals(apply(board))
  const all = closes >= t.savings - TOLERANCE

  const costs: SolutionCost[] = [{ label: 'Saved each month', from: money(t.savings), to: money(after.savings) }]
  const goal = first.c.goal
  if (goal) {
    const before = Math.ceil(goal / first.monthly)
    const later = first.monthly - cuts.get(first.c.id)! > 0 ? Math.ceil(goal / (first.monthly - cuts.get(first.c.id)!)) : null
    costs.push({
      label: `${first.c.name || 'Your saving'}: reaching ${money(goal)}`,
      from: plural(before, 'month'),
      to: later === null ? 'on hold' : plural(later, 'month'),
    })
  }
  if (closes < gap - TOLERANCE) costs.push({ label: 'Still short each month', from: money(gap), to: money(gap - closes) })

  return {
    id: 'pause-savings',
    label: 'Savings',
    button: all ? 'Pause your monthly saving' : `Pause ${money(closes)} of your savings`,
    title: all ? 'Pause your monthly saving' : `Pause ${money(closes)} of your monthly saving`,
    why: overspending
      ? 'Saving less eases the plan, but your bills alone are more than you earn, so this only helps part of the way.'
      : 'Your bills fit inside your income. It’s the saving you planned on top of them that doesn’t. Saving a little less for a while makes the plan fit, without changing how you live.',
    closes,
    target: 'saving',
    ghostId: first.c.id,
    apply,
    after,
    costs,
    note: 'You can put the money back whenever you like. The cost is time: your savings grow more slowly until you do.',
  }
}

// Trim the same percent off every flexible expense, at most GUIDES.trimCap.
function trimSpending(board: Board, gap: number, t: ReturnType<typeof monthTotals>): Solution | null {
  const flexible = [
    ...board.expenseFlows
      .filter((c) => FLEXIBLE.includes(c.category ?? 'Other'))
      .map((c) => ({ id: c.id, target: 'expense' as const, category: c.category ?? 'Other', monthly: monthlyExpense(c.amount, c.frequency) })),
    ...board.expenseGroups
      .filter((g) => FLEXIBLE.includes(g.category))
      .map((g) => ({ id: g.id, target: 'group' as const, category: g.category, monthly: groupMonthlyTotal(g) })),
  ].filter((x) => x.monthly > 0)
  const total = flexible.reduce((sum, x) => sum + x.monthly, 0)
  if (total <= 0) return null

  // trim exactly what closes the gap, but never more than the cap
  const fraction = Math.min(GUIDES.trimCap / 100, gap / total)
  const pct = Math.max(1, Math.round(fraction * 100))
  const ids = new Set(flexible.map((x) => x.id))
  const keep = 1 - fraction
  const apply = (b: Board): Board => ({
    ...b,
    expenseFlows: b.expenseFlows.map((c) => (ids.has(c.id) ? { ...c, amount: round2(c.amount * keep) } : c)),
    expenseGroups: b.expenseGroups.map((g) =>
      ids.has(g.id) ? { ...g, items: g.items.map((item) => ({ ...item, amount: round2(item.amount * keep) })) } : g),
  })
  const after = monthTotals(apply(board))
  const closes = Math.min(gap, t.bills - after.bills)
  const biggest = [...flexible].sort((a, b) => b.monthly - a.monthly)[0]
  const onlySubscriptions = flexible.every((x) => x.category === 'Subscriptions')
  const what = onlySubscriptions ? 'subscriptions' : 'flexible spending'
  const partial = closes < gap - TOLERANCE

  const costs: SolutionCost[] = [{ label: 'Flexible spending each month', from: money(total), to: money(total * keep) }]
  if (partial) costs.push({ label: 'Still short each month', from: money(gap), to: money(gap - closes) })

  return {
    id: 'trim-spending',
    label: 'Spending',
    button: `Trim your ${what} by ${pct}%`,
    title: `Trim your ${what} by about ${pct}%`,
    why: onlySubscriptions
      ? 'Subscriptions are the easiest place to find money, because most can be paused or cancelled without changing your day. A small trim across them frees up the gap.'
      : 'Flexible spending is the easiest place to find money, because most of it can be eased without changing how you live. A small trim across it frees up the gap.',
    closes,
    target: biggest.target,
    ghostId: biggest.id,
    apply,
    after,
    costs,
    note: `You choose what to ease, such as the things you use least.${partial ? ' It closes part of the gap, not all of it.' : ''}`,
  }
}

// Bring in more income: exactly the gap.
function earnMore(board: Board, gap: number): Solution | null {
  const income = [...board.incomeFlows].sort(
    (a, b) => monthlyIncomeOf(b.payAmount, b.frequency) - monthlyIncomeOf(a.payAmount, a.frequency),
  )[0]
  if (!income) return null
  const monthly = monthlyIncomeOf(income.payAmount, income.frequency)
  if (monthly <= 0) return null
  const raise = (monthly + gap) / monthly
  const apply = (b: Board): Board => ({
    ...b,
    incomeFlows: b.incomeFlows.map((c) => (c.id === income.id ? { ...c, payAmount: round2(c.payAmount * raise) } : c)),
  })

  return {
    id: 'earn-more',
    label: 'Income',
    button: `Earn ${money(gap)} more each month`,
    title: `Bring in ${money(gap)} more each month`,
    why: 'Your bills and your saving can stay exactly as they are. Bringing in a little more income covers the whole plan, so nothing has to be cut.',
    closes: gap,
    target: 'income',
    ghostId: income.id,
    apply,
    after: monthTotals(apply(board)),
    costs: [
      { label: 'Extra each week', to: `about ${money((gap * 12) / 52)}` },
      { label: 'Extra each year', to: money(gap * 12) },
    ],
    note: 'Your spending and saving stay as they are. The cost is the extra work, or a raise, to get there.',
  }
}

// Everything the Results tab shows, worked out from the board.
export function analyze(board: Board): Analysis {
  const t = monthTotals(board)
  const out = t.bills + t.savings
  const leftOver = t.income - out

  const kind: ResultsKind =
    t.income <= 0 || out <= 0 ? 'empty'
    : t.bills - t.income > TOLERANCE ? 'overspending'
    : out - t.income > TOLERANCE ? 'plan'
    : 'fits'

  const base = { ...t, out, leftOver, loose: unlinkedCount(board) }
  if (kind === 'empty') return { kind, ...base, problems: [], working: [], solutions: [] }

  const gap = out - t.income
  const solutions =
    kind === 'fits'
      ? []
      : [pauseSavings(board, gap, kind === 'overspending', t), trimSpending(board, gap, t), earnMore(board, gap)]
          .filter((s): s is Solution => s !== null)
          .slice(0, MAX_SHOWN)

  return {
    kind,
    ...base,
    problems: findProblems(board, kind, t.income, t.savings),
    working: kind === 'fits' ? findWorking(board, t.income, t.savings, leftOver) : [],
    solutions,
  }
}
