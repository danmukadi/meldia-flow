// Changes to the board, as pure functions: board in, new board out.
// The grid page (and later the server) applies these; none of them touch React.

import { EXPENSE_LINK_COLOR, INCOME_LINK_COLOR, JUMPSTART_KEY_ID, SAVING_LINK_COLOR, SYSTEM_LINK_COLOR } from './constants'
import { componentKind } from './graph'
import type { Board, Point } from './types'

const isIncome = (board: Board, id: string) => board.incomeFlows.some((i) => i.id === id)

// Remove components and every link touching them. (A system's own details are
// cleared by `removeSystem`.)
export function removeComponents(board: Board, ids: Set<string>): Board {
  return {
    ...board,
    incomeFlows: board.incomeFlows.filter((c) => !ids.has(c.id)),
    expenseFlows: board.expenseFlows.filter((c) => !ids.has(c.id)),
    savingFlows: board.savingFlows.filter((c) => !ids.has(c.id)),
    expenseGroups: board.expenseGroups.filter((c) => !ids.has(c.id)),
    connections: board.connections.filter((c) => !ids.has(c.from) && !ids.has(c.to)),
  }
}

// Remove the system: its key, the given components (everything connected to
// it) and their links.
export function removeSystem(board: Board, connected: Set<string>): Board {
  return {
    ...removeComponents(board, new Set([...connected, JUMPSTART_KEY_ID])),
    jumpstartPos: null,
    systemName: '',
    systemCreatedAt: null,
  }
}

// Move components by (dx, dy) from where they started.
export function moveComponents(board: Board, starts: Map<string, Point>, dx: number, dy: number): Board {
  const moved = (id: string) => {
    const from = starts.get(id)!
    return { x: from.x + dx, y: from.y + dy }
  }
  const move = <T extends { id: string; position: Point }>(list: T[]) =>
    list.map((c) => (starts.has(c.id) ? { ...c, position: moved(c.id) } : c))
  return {
    ...board,
    incomeFlows: move(board.incomeFlows),
    expenseFlows: move(board.expenseFlows),
    savingFlows: move(board.savingFlows),
    expenseGroups: move(board.expenseGroups),
    jumpstartPos: starts.has(JUMPSTART_KEY_ID) ? moved(JUMPSTART_KEY_ID) : board.jumpstartPos,
  }
}

// Set who pays for an expense / expense group, or funds a saving: replaces its
// income link (one payer each) with a link from `payerId`, or none.
// `dropSystemLink`: also remove a system-key link to it (single expenses used
// to be auto-linked to the key; confirming one clears that old link).
export function setPayerLink(board: Board, targetId: string, payerId: string | null, dropSystemLink = false): Board {
  const kind = componentKind(board, targetId)
  const color = kind === 'saving' ? SAVING_LINK_COLOR : EXPENSE_LINK_COLOR
  const kept = board.connections.filter(
    (c) => !(c.to === targetId && ((dropSystemLink && c.from === JUMPSTART_KEY_ID) || isIncome(board, c.from)))
  )
  return { ...board, connections: payerId ? [...kept, { from: payerId, to: targetId, color }] : kept }
}

// Link an income to the system key (the only automatic link).
export function linkIncomeToSystem(board: Board, incomeId: string): Board {
  if (board.connections.some((c) => c.from === JUMPSTART_KEY_ID && c.to === incomeId)) return board
  return { ...board, connections: [...board.connections, { from: JUMPSTART_KEY_ID, to: incomeId, color: SYSTEM_LINK_COLOR }] }
}

// Link two components by hand (a connector orb dropped on another component).
// Returns null when nothing should change (same component, already linked,
// or not a component).
//   income + expense / group / saving: the income pays for (or funds) it;
//     one payer each, and its "Paid by" / "Funded by" is set to match
//   anything + the system key: a gold line from the key
//   anything else: a line in the dragged card's color
export function linkComponents(board: Board, fromId: string, toId: string): Board | null {
  if (fromId === toId) return null
  if (board.connections.some((c) => (c.from === fromId && c.to === toId) || (c.from === toId && c.to === fromId))) return null
  const fromKind = componentKind(board, fromId)
  const toKind = componentKind(board, toId)
  if (!fromKind || !toKind) return null
  const kinds = [fromKind, toKind]

  if (kinds.includes('income') && kinds.some((k) => k === 'expense' || k === 'expenseGroup' || k === 'saving')) {
    const incomeId = fromKind === 'income' ? fromId : toId
    const targetId = fromKind === 'income' ? toId : fromId
    const linked = setPayerLink(board, targetId, incomeId)
    return {
      ...linked,
      expenseFlows: linked.expenseFlows.map((c) => (c.id === targetId ? { ...c, paidBy: incomeId } : c)),
      expenseGroups: linked.expenseGroups.map((c) => (c.id === targetId ? { ...c, paidBy: incomeId } : c)),
      savingFlows: linked.savingFlows.map((c) => (c.id === targetId ? { ...c, fundedBy: incomeId } : c)),
    }
  }
  if (kinds.includes('system')) {
    const otherId = fromKind === 'system' ? toId : fromId
    return { ...board, connections: [...board.connections, { from: JUMPSTART_KEY_ID, to: otherId, color: SYSTEM_LINK_COLOR }] }
  }
  const color = fromKind === 'income' ? INCOME_LINK_COLOR : fromKind === 'saving' ? SAVING_LINK_COLOR : EXPENSE_LINK_COLOR
  return { ...board, connections: [...board.connections, { from: fromId, to: toId, color }] }
}

// Cut one link. Cutting an income's payer link also clears that card's
// "Paid by" / "Funded by".
export function cutConnection(board: Board, index: number): Board {
  const conn = board.connections[index]
  if (!conn) return board
  return {
    ...board,
    connections: board.connections.filter((_, i) => i !== index),
    expenseFlows: board.expenseFlows.map((c) => (c.id === conn.to && c.paidBy === conn.from ? { ...c, paidBy: null } : c)),
    expenseGroups: board.expenseGroups.map((c) => (c.id === conn.to && c.paidBy === conn.from ? { ...c, paidBy: null } : c)),
    savingFlows: board.savingFlows.map((c) => (c.id === conn.to && c.fundedBy === conn.from ? { ...c, fundedBy: null } : c)),
  }
}
