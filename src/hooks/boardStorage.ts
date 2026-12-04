'use client'

import localforage from 'localforage'
import { isBoard } from '@/lib/flow/validate'
import type { Board } from '@/lib/flow/types'

// Where a guest's board lives: in this tab only (sessionStorage). It survives an
// accidental refresh and is gone when the tab closes, so a finance board never
// sits on a computer someone else might use. See docs/funnel.md.

const SESSION_KEY = 'flowGuestBoard'

export function readSessionBoard(): Board | null {
  try {
    const text = window.sessionStorage.getItem(SESSION_KEY)
    if (!text) return null
    const parsed: unknown = JSON.parse(text)
    return isBoard(parsed) ? parsed : null
  } catch {
    return null
  }
}

export function writeSessionBoard(board: Board) {
  try {
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(board))
  } catch {
    /* storage full or blocked: the board still works, it just isn't kept through a refresh */
  }
}

export function clearSessionBoard() {
  try {
    window.sessionStorage.removeItem(SESSION_KEY)
  } catch {
    /* nothing to clear */
  }
}

// --- The old way ---
// Until now the board was autosaved in the browser for good (localforage). That
// data is moved into this tab once and then deleted, so it doesn't linger.

const LEGACY_KEYS = {
  connections: 'connections',
  incomeFlows: 'incomeFlowComponents',
  expenseFlows: 'expenseFlowComponents',
  savingFlows: 'savingFlowComponents',
  expenseGroups: 'expenseGroupComponents',
  jumpstartPos: 'jumpstartKeyPosition',
  systemName: 'systemName',
  systemCreatedAt: 'systemCreatedAt',
} as const
const RETIRED_KEYS = [
  'hasMainCard', 'mainCardName', 'mainCardPosition', 'incomeComponents', 'starterIncomePlaced',
  'draftIncomePlaced', 'checkingComponents', 'savingsComponents', 'expensesComponents', 'incomeFlowCardPosition',
]

// Moves any board saved the old way into this tab (unless the tab already has
// one), then removes it from permanent storage.
export async function moveLegacyBoardIntoTab() {
  try {
    const get = <T,>(key: string) => localforage.getItem<T>(key)
    const jumpstartPos = await get<Board['jumpstartPos']>(LEGACY_KEYS.jumpstartPos)
    const board: Board = {
      connections: (await get<Board['connections']>(LEGACY_KEYS.connections)) ?? [],
      incomeFlows: (await get<Board['incomeFlows']>(LEGACY_KEYS.incomeFlows)) ?? [],
      expenseFlows: (await get<Board['expenseFlows']>(LEGACY_KEYS.expenseFlows)) ?? [],
      savingFlows: (await get<Board['savingFlows']>(LEGACY_KEYS.savingFlows)) ?? [],
      expenseGroups: (await get<Board['expenseGroups']>(LEGACY_KEYS.expenseGroups)) ?? [],
      jumpstartPos,
      systemName: jumpstartPos ? (await get<string>(LEGACY_KEYS.systemName)) || 'Demo System' : '',
      systemCreatedAt: jumpstartPos ? await get<string>(LEGACY_KEYS.systemCreatedAt) : null,
    }
    const hasOldBoard = jumpstartPos !== null || board.incomeFlows.length > 0 || board.expenseFlows.length > 0
    if (hasOldBoard && isBoard(board) && !readSessionBoard()) writeSessionBoard(board)
    await Promise.all([...Object.values(LEGACY_KEYS), ...RETIRED_KEYS].map((key) => localforage.removeItem(key)))
  } catch {
    /* nothing old to move */
  }
}
