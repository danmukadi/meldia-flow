// Where components are on the grid, and the shape of the lines between them.

import { EXPENSE_COMPACT_SIZE, EXPENSE_GROUP_SIZE, EXPENSE_SIZE, INCOME_FLOW_SIZE, JUMPSTART_KEY_ID, JUMPSTART_KEY_SIZE, SAVING_SIZE } from './constants'
import type { Board, BoardCard, Connection, ExpenseFlow, ExpenseGroupFlow, Point, SavingFlow } from './types'

// An expense card's size: the full card, or the compact one.
export const expenseSize = (c: Pick<ExpenseFlow, 'compact'>) => (c.compact ? EXPENSE_COMPACT_SIZE : EXPENSE_SIZE)

// A group's size: as tall as its list, which shows from 1 to 5 rows (29px each), or the compact card.
export const groupSize = (g: Pick<ExpenseGroupFlow, 'items' | 'compact'>) =>
  g.compact ? EXPENSE_COMPACT_SIZE : { width: EXPENSE_GROUP_SIZE.width, height: EXPENSE_GROUP_SIZE.height - (5 - Math.min(5, Math.max(1, g.items.length))) * 29 }

// A savings card's size: the full card, or the compact one, which is the same size as an expense's.
export const savingSize = (c: Pick<SavingFlow, 'compact'>) => (c.compact ? EXPENSE_COMPACT_SIZE : SAVING_SIZE)

// Every card on the board with its footprint, in grid coordinates.
export function boardCards(board: Board): BoardCard[] {
  return [
    ...board.incomeFlows.map((c) => ({ id: c.id, ...c.position, w: INCOME_FLOW_SIZE.width, h: INCOME_FLOW_SIZE.height })),
    ...board.expenseFlows.map((c) => ({ id: c.id, ...c.position, w: expenseSize(c).width, h: expenseSize(c).height })),
    ...board.savingFlows.map((c) => ({ id: c.id, ...c.position, w: savingSize(c).width, h: savingSize(c).height })),
    ...board.expenseGroups.map((c) => ({ id: c.id, ...c.position, w: groupSize(c).width, h: groupSize(c).height })),
    ...(board.jumpstartPos
      ? [{ id: JUMPSTART_KEY_ID, ...board.jumpstartPos, w: JUMPSTART_KEY_SIZE.width, h: JUMPSTART_KEY_SIZE.height }]
      : []),
  ]
}

// The middle of a component (where its lines attach), or null if it's not on the board.
export function componentCenter(board: Board, id: string): Point | null {
  const card = boardCards(board).find((c) => c.id === id)
  return card ? { x: card.x + card.w / 2, y: card.y + card.h / 2 } : null
}

// Where a draggable component is (its top-left), or null.
export function positionOf(board: Board, id: string): Point | null {
  const card = boardCards(board).find((c) => c.id === id)
  return card ? { x: card.x, y: card.y } : null
}

// A link's line: a smooth curve that leaves each end sideways, like a cable
// (the same shape as the line a card's connector orb pulls out).
export function connectionPath(board: Board, conn: Connection): string {
  const from = componentCenter(board, conn.from) ?? { x: 0, y: 0 }
  const to = componentCenter(board, conn.to) ?? { x: 0, y: 0 }
  const pull = Math.max(80, Math.abs(to.x - from.x) * 0.5)
  const dir = to.x >= from.x ? 1 : -1
  return `M ${from.x} ${from.y} C ${from.x + pull * dir} ${from.y}, ${to.x - pull * dir} ${to.y}, ${to.x} ${to.y}`
}
