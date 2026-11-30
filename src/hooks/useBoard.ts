'use client'

import { useEffect, useState } from 'react'
import localforage from 'localforage'
import type { Board } from '@/lib/flow/types'

// All board data in one place: the components, their links and the system.
//   - one `board` object (the single source of truth)
//   - setters per field (same shape as useState setters: a value or an updater)
//   - undo history: snapshots of the whole board, newest last
//   - saving: loaded once from browser storage, saved by one effect on change
// Storage is localforage (the browser) for now; moving it to the server later
// only means changing load/save here.

// How many steps back undo remembers.
const UNDO_LIMIT = 50

const EMPTY_BOARD: Board = {
  connections: [],
  incomeFlows: [],
  expenseFlows: [],
  savingFlows: [],
  expenseGroups: [],
  jumpstartPos: null,
  systemName: '',
  systemCreatedAt: null,
}

// Storage keys (unchanged from before, so existing saves still load).
const KEYS = {
  connections: 'connections',
  incomeFlows: 'incomeFlowComponents',
  expenseFlows: 'expenseFlowComponents',
  savingFlows: 'savingFlowComponents',
  expenseGroups: 'expenseGroupComponents',
  jumpstartPos: 'jumpstartKeyPosition',
  systemName: 'systemName',
  systemCreatedAt: 'systemCreatedAt',
} as const

// Keys saved by the retired draft cards; cleared on load.
const RETIRED_KEYS = [
  'hasMainCard', 'mainCardName', 'mainCardPosition', 'incomeComponents', 'starterIncomePlaced',
  'draftIncomePlaced', 'checkingComponents', 'savingsComponents', 'expensesComponents', 'incomeFlowCardPosition',
]

type Updater<T> = T | ((prev: T) => T)

export function useBoard() {
  const [board, setBoard] = useState<Board>(EMPTY_BOARD)
  const [isLoaded, setIsLoaded] = useState(false)
  const [history, setHistory] = useState<Board[]>([])
  // A change made in steps (creating/editing a component, creating a system)
  // keeps its "before" snapshot here until it's confirmed.
  const [pendingSnapshot, setPendingSnapshot] = useState<Board | null>(null)

  // Load once.
  useEffect(() => {
    const load = async () => {
      await Promise.all(RETIRED_KEYS.map((key) => localforage.removeItem(key)))
      const get = <T,>(key: string) => localforage.getItem<T>(key)
      const jumpstartPos = await get<Board['jumpstartPos']>(KEYS.jumpstartPos)
      setBoard({
        connections: (await get<Board['connections']>(KEYS.connections)) ?? [],
        incomeFlows: (await get<Board['incomeFlows']>(KEYS.incomeFlows)) ?? [],
        expenseFlows: (await get<Board['expenseFlows']>(KEYS.expenseFlows)) ?? [],
        savingFlows: (await get<Board['savingFlows']>(KEYS.savingFlows)) ?? [],
        expenseGroups: (await get<Board['expenseGroups']>(KEYS.expenseGroups)) ?? [],
        jumpstartPos,
        // the system's details only exist while there's a system
        systemName: jumpstartPos ? (await get<string>(KEYS.systemName)) || 'Demo System' : '',
        systemCreatedAt: jumpstartPos ? await get<string>(KEYS.systemCreatedAt) : null,
      })
      setIsLoaded(true)
    }
    load()
  }, [])

  // Save on every change (after loading, so the empty board never overwrites a save).
  useEffect(() => {
    if (!isLoaded) return
    localforage.setItem(KEYS.connections, board.connections)
    localforage.setItem(KEYS.incomeFlows, board.incomeFlows)
    localforage.setItem(KEYS.expenseFlows, board.expenseFlows)
    localforage.setItem(KEYS.savingFlows, board.savingFlows)
    localforage.setItem(KEYS.expenseGroups, board.expenseGroups)
    if (board.jumpstartPos) {
      localforage.setItem(KEYS.jumpstartPos, board.jumpstartPos)
      localforage.setItem(KEYS.systemName, board.systemName)
      if (board.systemCreatedAt) localforage.setItem(KEYS.systemCreatedAt, board.systemCreatedAt)
    } else {
      // no system: its details go too
      localforage.removeItem(KEYS.jumpstartPos)
      localforage.removeItem(KEYS.systemName)
      localforage.removeItem(KEYS.systemCreatedAt)
    }
  }, [board, isLoaded])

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
