// Sidebar stats, health, Sterling's next step and whether the system can run.

import { monthlyExpense, monthlyIncomeOf, monthlySaving } from './money'
import { componentIds, unlinkedCount } from './graph'
import { RELAXED_RUN_RULES } from './constants'
import type { Board, ExpenseGroupFlow } from './types'

const expenseCount = (board: Board) => board.expenseFlows.length + board.expenseGroups.length

// A group's monthly total (each line converted from how it's paid).
export const groupMonthlyTotal = (group: Pick<ExpenseGroupFlow, 'items'>) =>
  group.items.reduce((sum, item) => sum + monthlyExpense(item.amount, item.frequency ?? 'monthly'), 0)

// Total monthly income across all income components.
export const monthlyIncomeTotal = (board: Board) =>
  board.incomeFlows.reduce((sum, c) => sum + monthlyIncomeOf(c.payAmount, c.frequency), 0)

// What's left of one income after each stage of its funnel (Income, Take-home,
// After bills, Left over), as shares of that income. Worked out from what's on
// the board, so the income card's funnel reacts as cards are added or linked:
//   - Take-home is the pay as entered (we don't ask about tax), so it's 100%.
//   - After bills takes off the expenses and groups it pays for.
//   - Left over also takes off the savings it funds. It can go below 0.
// Something "paid by" an income counts in full for that income. Something with no
// income picked ("General income") is shared between the incomes in proportion to
// what each brings in. Null while there's nothing to show yet: no pay amount, or
// no expense or saving on the board.
export function incomeShares(board: Board, incomeId: string): number[] | null {
  const income = board.incomeFlows.find((c) => c.id === incomeId)
  if (!income) return null
  const monthly = monthlyIncomeOf(income.payAmount, income.frequency)
  const total = monthlyIncomeTotal(board)
  if (monthly <= 0 || total <= 0) return null
  if (expenseCount(board) + board.savingFlows.length === 0) return null

  const portion = (linkedTo: string | null) => (linkedTo === incomeId ? 1 : linkedTo === null ? monthly / total : 0)
  const bills =
    board.expenseFlows.reduce((sum, c) => sum + monthlyExpense(c.amount, c.frequency) * portion(c.paidBy), 0) +
    board.expenseGroups.reduce((sum, g) => sum + groupMonthlyTotal(g) * portion(g.paidBy), 0)
  const savings = board.savingFlows.reduce((sum, c) => sum + monthlySaving(c.amount, c.frequency) * portion(c.fundedBy), 0)

  return [1, 1, (monthly - bills) / monthly, (monthly - bills - savings) / monthly]
}

export interface SystemStats {
  components: number
  connections: number
  unlinked: number
  types: { type: string; count: number }[]
}

// Counts for the sidebar. All zero until a system exists.
export function systemStats(board: Board): SystemStats {
  if (!board.jumpstartPos) {
    return { components: 0, connections: 0, unlinked: 0, types: ['Income', 'Expenses', 'Savings'].map((type) => ({ type, count: 0 })) }
  }
  return {
    components: componentIds(board).length,
    connections: board.connections.length,
    unlinked: unlinkedCount(board),
    types: [
      { type: 'Income', count: board.incomeFlows.length },
      { type: 'Expenses', count: expenseCount(board) },
      { type: 'Savings', count: board.savingFlows.length },
    ],
  }
}

// Health: 25% each for having a system, at least one income, at least one
// expense, and every component being connected to something.
export function systemHealth(board: Board): number {
  if (!board.jumpstartPos) return 0
  const stats = systemStats(board)
  return 25 * [
    true,
    board.incomeFlows.length > 0,
    expenseCount(board) > 0,
    stats.components > 0 && stats.unlinked === 0,
  ].filter(Boolean).length
}

// Sterling's nudge: the one thing the system needs next.
export function nextStepMessage(board: Board): string {
  const unlinked = unlinkedCount(board)
  if (board.incomeFlows.length === 0) return 'Add an income first. It’s where every flow starts.'
  if (expenseCount(board) === 0) return 'Next, add an expense to see where your money goes.'
  if (unlinked > 0) return `Connect your ${unlinked} loose component${unlinked === 1 ? '' : 's'} to the system.`
  if (board.savingFlows.length === 0) return 'Looking good. Add a saving to keep building.'
  return 'Looking good. Everything is connected.'
}

// The system can be run once there's a system, an income and an expense (while
// testing in development, just the system: see RELAXED_RUN_RULES).
export const canRunSystem = (board: Board) =>
  !!board.jumpstartPos && (RELAXED_RUN_RULES || (board.incomeFlows.length > 0 && expenseCount(board) > 0))
