'use client'

import { useState } from 'react'
import type { Board } from '@/lib/flow/types'

// All board data in one place: the components, their links and the system.
//   - one `board` object (the single source of truth)
//   - setters per field (same shape as useState setters: a value or an updater)
//   - undo history: snapshots of the whole board, newest last
// Where the board is kept between visits is not decided here: a guest's board
// lives only for the tab, a signed-in user's in their account (see
// useBoardStorage.ts). It's put here with `loadBoard`.

// How many steps back undo remembers.
const UNDO_LIMIT = 50

export const EMPTY_BOARD: Board = {
  connections: [],
  incomeFlows: [],
  expenseFlows: [],
  savingFlows: [],
  expenseGroups: [],
  jumpstartPos: null,
  systemName: '',
  systemCreatedAt: null,
}

type Updater<T> = T | ((prev: T) => T)

export function useBoard() {
  const [board, setBoard] = useState<Board>(EMPTY_BOARD)
  // false until the board has been loaded (from the tab, or from the account)
  const [isLoaded, setIsLoaded] = useState(false)
  const [history, setHistory] = useState<Board[]>([])
  // A change made in steps (creating/editing a component, creating a system)
  // keeps its "before" snapshot here until it's confirmed.
  const [pendingSnapshot, setPendingSnapshot] = useState<Board | null>(null)

  // Put a whole board in place (the first load, signing in or out): undo starts fresh.
  const loadBoard = (next: Board) => {
    setBoard(next)
    setHistory([])
    setPendingSnapshot(null)
    setIsLoaded(true)
  }

  // A setter for one field of the board, like a useState setter.
  const setField =
    <K extends keyof Board>(key: K) =>
    (value: Updater<Board[K]>) =>
      setBoard((prev) => ({
        ...prev,
        [key]: typeof value === 'function' ? (value as (p: Board[K]) => Board[K])(prev[key]) : value,
      }))

  // --- Undo ---
  const takeSnapshot = () => board
  // Record the board as it is now, as one undo step.
  const pushHistory = () => setHistory((h) => [...h.slice(-(UNDO_LIMIT - 1)), board])
  // Confirm a step-by-step change: its "before" snapshot becomes one undo step.
  const commitPending = () => {
    if (pendingSnapshot) setHistory((h) => [...h.slice(-(UNDO_LIMIT - 1)), pendingSnapshot])
    setPendingSnapshot(null)
  }
  const undo = () => {
    const last = history[history.length - 1]
    if (!last) return
    setHistory((h) => h.slice(0, -1))
    setBoard(last) // saving follows automatically
  }

  // Apply a board change (e.g. one of the functions in src/lib/flow/actions.ts).
  const updateBoard = (change: (prev: Board) => Board) => setBoard(change)

  return {
    board,
    isLoaded,
    loadBoard,
    updateBoard,
    setConnections: setField('connections'),
    setIncomeFlows: setField('incomeFlows'),
    setExpenseFlows: setField('expenseFlows'),
    setSavingFlows: setField('savingFlows'),
    setExpenseGroups: setField('expenseGroups'),
    setJumpstartPos: setField('jumpstartPos'),
    setSystemName: setField('systemName'),
    setSystemCreatedAt: setField('systemCreatedAt'),
    // undo
    hasHistory: history.length > 0,
    takeSnapshot,
    pushHistory,
    setPendingSnapshot,
    commitPending,
    undo,
  }
}
