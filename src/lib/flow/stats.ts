// Sidebar stats, health, Goldie's next step and whether the system can run.

import { monthlyExpense, monthlyIncomeOf } from './money'
import { componentIds, unlinkedCount } from './graph'
import type { Board, ExpenseGroupFlow } from './types'

const expenseCount = (board: Board) => board.expenseFlows.length + board.expenseGroups.length

// A group's monthly total (each line converted from how it's paid).
export const groupMonthlyTotal = (group: Pick<ExpenseGroupFlow, 'items'>) =>
  group.items.reduce((sum, item) => sum + monthlyExpense(item.amount, item.frequency ?? 'monthly'), 0)

// Total monthly income across all income components.
export const monthlyIncomeTotal = (board: Board) =>
  board.incomeFlows.reduce((sum, c) => sum + monthlyIncomeOf(c.payAmount, c.frequency), 0)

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

// Goldie's nudge: the one thing the system needs next.
export function nextStepMessage(board: Board): string {
  const unlinked = unlinkedCount(board)
  if (board.incomeFlows.length === 0) return 'Add an income first. It’s where every flow starts.'
  if (expenseCount(board) === 0) return 'Next, add an expense to see where your money goes.'
  if (unlinked > 0) return `Connect your ${unlinked} loose component${unlinked === 1 ? '' : 's'} to the system.`
  if (board.savingFlows.length === 0) return 'Looking good. Add a saving to keep building.'
  return 'Looking good. Everything is connected.'
}

// The system can be run once there's a system, an income and an expense.
export const canRunSystem = (board: Board) =>
  !!board.jumpstartPos && board.incomeFlows.length > 0 && expenseCount(board) > 0
