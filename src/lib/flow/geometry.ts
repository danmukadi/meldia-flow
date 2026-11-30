// Where components are on the grid, and the shape of the lines between them.

import { EXPENSE_GROUP_SIZE, EXPENSE_SIZE, INCOME_FLOW_SIZE, JUMPSTART_KEY_ID, JUMPSTART_KEY_SIZE, SAVING_SIZE } from './constants'
import type { Board, BoardCard, Connection, Point } from './types'

// Every card on the board with its footprint, in grid coordinates.
export function boardCards(board: Board): BoardCard[] {
  return [
    ...board.incomeFlows.map((c) => ({ id: c.id, ...c.position, w: INCOME_FLOW_SIZE.width, h: INCOME_FLOW_SIZE.height })),
    ...board.expenseFlows.map((c) => ({ id: c.id, ...c.position, w: EXPENSE_SIZE.width, h: EXPENSE_SIZE.height })),
    ...board.savingFlows.map((c) => ({ id: c.id, ...c.position, w: SAVING_SIZE.width, h: SAVING_SIZE.height })),
    ...board.expenseGroups.map((c) => ({ id: c.id, ...c.position, w: EXPENSE_GROUP_SIZE.width, h: EXPENSE_GROUP_SIZE.height })),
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
