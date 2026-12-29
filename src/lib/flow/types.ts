// The data behind every component on the board.
// Pure TypeScript: no React, safe on the client and the server.

import type { ExpenseFrequency, PayFrequency, SavingsFrequency } from './money'

export type Point = { x: number; y: number }

// What kind of expense it is. Lets results group spending ("you spend 41% on Housing").
export const EXPENSE_CATEGORIES = [
  'Housing',
  'Utilities',
  'Food',
  'Transport',
  'Subscriptions',
  'Insurance',
  'Debt',
  'Other',
] as const
export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number]

// What a saving is for. Lets results give advice (emergency coverage, goal
// timelines, retirement share).
export const SAVINGS_PURPOSES = ['Emergency', 'Goal', 'Retirement', 'General'] as const
export type SavingsPurpose = (typeof SAVINGS_PURPOSES)[number]

// An income component.
export interface IncomeFlow {
  id: string
  source: string // where it comes from, e.g. the employer
  payAmount: number // one paycheck, in dollars
  frequency: PayFrequency
  position: Point // grid coordinates
}

// A single expense component.
export interface ExpenseFlow {
  id: string
  name: string
  amount: number // one payment, in dollars
  frequency: ExpenseFrequency
  category?: ExpenseCategory // older saves may not have one: treated as Other
  paidBy: string | null // id of the income that pays for it (optional)
  position: Point
  compact?: boolean // shown as the small card
}

// One line in an expense group, entered as it's actually paid.
export interface ExpenseGroupItem {
  name: string
  amount: number
  frequency?: ExpenseFrequency // default monthly
}

// An expense group: many small expenses in one card (subscriptions etc.).
export interface ExpenseGroupFlow {
  id: string
  name: string
  category: ExpenseCategory
  items: ExpenseGroupItem[]
  paidBy: string | null
  position: Point
  compact?: boolean // shown as the small card
}

// A savings component.
export interface SavingFlow {
  id: string
  name: string
  amount: number // one contribution, in dollars
  frequency: SavingsFrequency
  purpose: SavingsPurpose
  goal: number | null // target amount (optional)
  fundedBy: string | null // id of the income it comes from (optional)
  compact?: boolean // shown as the small card
  position: Point
}

// A link between two components (or a component and the system key).
export interface Connection {
  from: string
  to: string
  color: string
}

// Everything on the board (what undo snapshots and, later, the server stores).
export interface Board {
  connections: Connection[]
  incomeFlows: IncomeFlow[]
  expenseFlows: ExpenseFlow[]
  savingFlows: SavingFlow[]
  expenseGroups: ExpenseGroupFlow[]
  jumpstartPos: Point | null // the system's key; null = no system yet
  systemName: string
  systemCreatedAt: string | null // ISO date
}

// A card's footprint on the grid (for placement, the minimap and selection).
export interface BoardCard {
  id: string
  x: number
  y: number
  w: number
  h: number
}
