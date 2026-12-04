// How components are connected.

import { JUMPSTART_KEY_ID } from './constants'
import type { Board, Connection } from './types'

export type ComponentKind = 'system' | 'income' | 'expense' | 'saving' | 'expenseGroup'

// What kind of component an id belongs to (null = not on the board).
export function componentKind(board: Board, id: string): ComponentKind | null {
  if (id === JUMPSTART_KEY_ID) return board.jumpstartPos ? 'system' : null
  if (board.incomeFlows.some((c) => c.id === id)) return 'income'
  if (board.expenseFlows.some((c) => c.id === id)) return 'expense'
  if (board.savingFlows.some((c) => c.id === id)) return 'saving'
  if (board.expenseGroups.some((c) => c.id === id)) return 'expenseGroup'
  return null
}

// Components that belong to the system: everything reachable from the system
// key through connections (links in either direction, and chains, count).
// Deleting the system deletes all of these too.
export function systemComponentIds(connections: Connection[], hasSystem: boolean): Set<string> {
  const reached = new Set<string>()
  if (!hasSystem) return reached
  const queue = [JUMPSTART_KEY_ID]
  while (queue.length) {
    const id = queue.shift()!
    for (const c of connections) {
      const next = c.from === id ? c.to : c.to === id ? c.from : null
      if (next && next !== JUMPSTART_KEY_ID && !reached.has(next)) {
        reached.add(next)
        queue.push(next)
      }
    }
  }
  return reached
}

// Ids of every user component (not the system key).
export const componentIds = (board: Board) => [
  ...board.incomeFlows.map((c) => c.id),
  ...board.expenseFlows.map((c) => c.id),
  ...board.savingFlows.map((c) => c.id),
  ...board.expenseGroups.map((c) => c.id),
]

// How many user components have no link at all.
export function unlinkedCount(board: Board) {
  const linked = new Set(board.connections.flatMap((c) => [c.from, c.to]))
  return componentIds(board).filter((id) => !linked.has(id)).length
}

// Whether there's anything on the board: a system or any component.
export const boardHasContent = (board: Board) => board.jumpstartPos !== null || componentIds(board).length > 0
