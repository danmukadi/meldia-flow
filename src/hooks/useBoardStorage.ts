'use client'

import { useEffect, useRef, useState } from 'react'
import { deleteSavedSystem, listSystems, loadSystem, renameSystem, saveSystem } from '@/server/systems'
import { boardHasContent } from '@/lib/flow/graph'
import type { Board } from '@/lib/flow/types'
import type { SavedSystem } from '@/components/app/sidebar/SavedSystems'
import type { SaveState } from '@/components/app/command-center/ButtonColumn'
import { EMPTY_BOARD } from './useBoard'
import { clearSessionBoard, moveLegacyBoardIntoTab, readSessionBoard, writeSessionBoard } from './boardStorage'

// Where the board lives (the plan is in docs/funnel.md):
//   - A guest's board lives in this tab only: it isn't kept on the computer.
//   - Signing up moves the guest's board into the account. From then on the
//     account's copy is the real one: it loads when they sign in and saves as
//     they work. There's one system per account for now.
//   - If someone signs in with a board on screen and a system already saved, they
//     choose which to keep (`conflict`).
//   - Logging out clears the board from the screen.

// How long after the last change a signed-in user's board is saved.
const AUTOSAVE_MS = 1500

export interface StorageConflict {
  accountBoard: Board // the system saved in the account
  accountId: string
}

// What a start-up (or sign-in / sign-out) works out, before anything is shown.
type Outcome =
  | { type: 'guest'; board: Board }
  | { type: 'error'; mine: Board | null }
  // `board` null = keep what's on screen. `baseline` is what the account now holds.
  | { type: 'ready'; board: Board | null; id: string | null; systems: SavedSystem[]; baseline: string }
  | { type: 'conflict'; mine: Board; accountBoard: Board; accountId: string; systems: SavedSystem[] }

async function guestOutcome(afterSignOut: boolean): Promise<Outcome> {
  if (afterSignOut) {
    clearSessionBoard()
    return { type: 'guest', board: EMPTY_BOARD }
  }
  await moveLegacyBoardIntoTab()
  return { type: 'guest', board: readSessionBoard() ?? EMPTY_BOARD }
}

// `onScreen`: the board showing now, if one has been loaded (a guest who just signed in).
async function accountOutcome(onScreen: Board | null): Promise<Outcome> {
  await moveLegacyBoardIntoTab()
  const mine = onScreen ?? readSessionBoard()
  const hasMine = !!mine && boardHasContent(mine)

  const list = await listSystems()
  if (!list.ok) return { type: 'error', mine }
  const systems = list.systems

  if (systems.length === 0) {
    if (!hasMine) {
      clearSessionBoard()
      return { type: 'ready', board: EMPTY_BOARD, id: null, systems, baseline: JSON.stringify(EMPTY_BOARD) }
    }
    // a first account: the board they built as a guest becomes their system
    const saved = await saveSystem({ board: mine })
    if (!saved.ok) return { type: 'error', mine }
    clearSessionBoard()
    const after = await listSystems()
    return { type: 'ready', board: onScreen ? null : mine, id: saved.id, systems: after.ok ? after.systems : systems, baseline: JSON.stringify(mine) }
  }

  const loaded = await loadSystem(systems[0].id) // the most recently saved
  if (!loaded.ok) return { type: 'error', mine }
  if (!hasMine) {
    clearSessionBoard()
    return { type: 'ready', board: loaded.board, id: systems[0].id, systems, baseline: JSON.stringify(loaded.board) }
  }
  return { type: 'conflict', mine, accountBoard: loaded.board, accountId: systems[0].id, systems }
}

export function useBoardStorage({ userId, authReady, board, isLoaded, loadBoard }: {
  userId: string | null // null = a guest
  authReady: boolean // we know whether someone is signed in
  board: Board
  isLoaded: boolean
  loadBoard: (board: Board) => void
}) {
  const [guestActive, setGuestActive] = useState(false) // the board on screen is a guest's
  const [accountReady, setAccountReady] = useState(false) // the account's system is loaded: saving is on
  const [savedSystemId, setSavedSystemId] = useState<string | null>(null)
  const [savedSystems, setSavedSystems] = useState<SavedSystem[]>([])
  const [saveState, setSaveState] = useState<SaveState>('idle')
  const [conflict, setConflict] = useState<StorageConflict | null>(null)

  // the latest values, for the callbacks below
  const boardRef = useRef(board)
  const loadedRef = useRef(isLoaded)
  useEffect(() => {
    boardRef.current = board
    loadedRef.current = isLoaded
  })
  const savedIdRef = useRef<string | null>(null)
  const lastSavedRef = useRef('') // the board as the account last held it
  const chain = useRef<Promise<unknown>>(Promise.resolve()) // saves go one at a time
  const flow = useRef<{ key: string; outcome: Promise<Outcome> } | null>(null)
  const wasSignedIn = useRef(false)

  const flashSave = (state: SaveState) => {
    setSaveState(state)
    setTimeout(() => setSaveState('idle'), state === 'saved' ? 1600 : 2400)
  }

  const enterAccount = (id: string | null, systems: SavedSystem[], baseline: string) => {
    savedIdRef.current = id
    setSavedSystemId(id)
    setSavedSystems(systems)
    lastSavedRef.current = baseline
    clearSessionBoard() // the account has it now: nothing is left behind in the tab
    setGuestActive(false)
    setAccountReady(true)
  }

  // Start-up, signing in and signing out: work out which board to show.
  useEffect(() => {
    if (!authReady) return
    const key = userId ?? 'guest'
    let cancelled = false
    if (flow.current?.key !== key) {
      flow.current = {
        key,
        outcome: userId ? accountOutcome(loadedRef.current ? boardRef.current : null) : guestOutcome(wasSignedIn.current),
      }
    }
    flow.current.outcome.then((outcome) => {
      if (cancelled) return
      if (outcome.type === 'guest') {
        wasSignedIn.current = false
        savedIdRef.current = null
        lastSavedRef.current = ''
        setSavedSystemId(null)
        setSavedSystems([])
        setConflict(null)
        setAccountReady(false)
        setGuestActive(true)
        loadBoard(outcome.board)
        return
      }
      wasSignedIn.current = true
      if (outcome.type === 'error') {
        // couldn't reach the account: show what they have, and don't save until a reload works
        if (!loadedRef.current) loadBoard(outcome.mine ?? EMPTY_BOARD)
        setGuestActive(false)
        flashSave('error')
        return
      }
      if (outcome.type === 'conflict') {
        if (!loadedRef.current) loadBoard(outcome.mine)
        setSavedSystems(outcome.systems)
        setGuestActive(false)
        setConflict({ accountBoard: outcome.accountBoard, accountId: outcome.accountId })
        return
      }
      if (outcome.board) loadBoard(outcome.board)
      enterAccount(outcome.id, outcome.systems, outcome.baseline)
    })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authReady, userId])

  // A guest's board is kept for the tab only.
  useEffect(() => {
    if (!isLoaded || !guestActive) return
    if (boardHasContent(board)) writeSessionBoard(board)
    else clearSessionBoard()
  }, [board, isLoaded, guestActive])

  // Save the board to the account, one save after another.
  const persist = (target: Board): Promise<boolean> => {
    const task = chain.current.then(async () => {
      const result = await saveSystem({ id: savedIdRef.current, board: target })
      if (!result.ok) return false
      savedIdRef.current = result.id
      setSavedSystemId(result.id)
      lastSavedRef.current = JSON.stringify(target)
      const list = await listSystems()
      if (list.ok) setSavedSystems(list.systems)
      return true
    })
    chain.current = task.catch(() => false)
    return task.catch(() => false)
  }

  // Signed in: save a moment after each change. An empty board only counts once
  // there's a saved system to empty.
  useEffect(() => {
    if (!accountReady || !isLoaded) return
    if (JSON.stringify(board) === lastSavedRef.current) return
    if (!boardHasContent(board) && !savedIdRef.current) return
    const timer = setTimeout(() => {
      persist(board).then((ok) => { if (!ok) flashSave('error') })
    }, AUTOSAVE_MS)
    return () => clearTimeout(timer)
  }, [board, accountReady, isLoaded])

  // The Save System button: saves right now.
  const saveNow = async () => {
    if (saveState === 'saving') return
    if (!accountReady) {
      flashSave('error') // the account isn't loaded (it couldn't be reached, or a choice is waiting)
      return
    }
    setSaveState('saving')
    flashSave((await persist(boardRef.current)) ? 'saved' : 'error')
  }

  // Before logging out: make sure the latest changes are in the account.
  const flush = async () => {
    if (!accountReady) return
    const latest = boardRef.current
    const changed = JSON.stringify(latest) !== lastSavedRef.current && (boardHasContent(latest) || !!savedIdRef.current)
    if (changed) await persist(latest)
    else await chain.current
  }

  // Signed in with a board on screen and a system already saved: keep one.
  const resolveConflict = async (keep: 'account' | 'mine') => {
    if (!conflict) return
    if (keep === 'account') {
      clearSessionBoard()
      loadBoard(conflict.accountBoard)
      enterAccount(conflict.accountId, savedSystems, JSON.stringify(conflict.accountBoard))
    } else {
      const mine = boardRef.current
      const result = await saveSystem({ id: conflict.accountId, board: mine })
      if (!result.ok) {
        flashSave('error')
        return
      }
      clearSessionBoard()
      const list = await listSystems()
      enterAccount(result.id, list.ok ? list.systems : savedSystems, JSON.stringify(mine))
    }
    setConflict(null)
  }

  // Start a blank system. A signed-in user's current system is saved first (it stays
  // in their list) and the next save creates a new one. With `replace` (an account
  // that's full) the blank board takes over the open system's place instead. A
  // guest's system is simply dropped, since it was never kept.
  const startNew = async ({ replace = false }: { replace?: boolean } = {}) => {
    if (conflict) return
    if (accountReady) {
      if (!replace) {
        await flush()
        savedIdRef.current = null // the next save creates a new system
        setSavedSystemId(null)
        lastSavedRef.current = JSON.stringify(EMPTY_BOARD)
      }
    } else if (guestActive) {
      clearSessionBoard()
    } else {
      return // signed in, but the account isn't loaded: nothing safe to replace
    }
    loadBoard(EMPTY_BOARD)
  }

  // Open one of the saved systems. The current one is saved first.
  const openSystem = async (id: string) => {
    if (!accountReady || conflict || id === savedIdRef.current) return false
    await flush()
    const loaded = await loadSystem(id)
    if (!loaded.ok) {
      flashSave('error')
      return false
    }
    savedIdRef.current = id
    setSavedSystemId(id)
    lastSavedRef.current = JSON.stringify(loaded.board)
    loadBoard(loaded.board)
    return true
  }

  // Rename a saved system. Returns true if it worked. The caller also renames the
  // board on screen when it's the open one (see `savedSystemId`).
  const renameSaved = async (id: string, name: string) => {
    const result = await renameSystem(id, name)
    if (!result.ok) {
      flashSave('error')
      return false
    }
    setSavedSystems((list) => list.map((s) => (s.id === id ? { ...s, name: result.name } : s)))
    return true
  }

  // Delete a saved system for good. If it's the one on screen, the screen goes blank.
  const removeSaved = async (id: string) => {
    if (!accountReady || conflict) return false
    await chain.current // let any save in flight land first, so it can't bring the system back
    const result = await deleteSavedSystem(id)
    if (!result.ok) {
      flashSave('error')
      return false
    }
    setSavedSystems((list) => list.filter((s) => s.id !== id))
    if (id === savedIdRef.current) {
      savedIdRef.current = null
      setSavedSystemId(null)
      lastSavedRef.current = JSON.stringify(EMPTY_BOARD)
      loadBoard(EMPTY_BOARD)
    }
    return true
  }

  return { savedSystemId, savedSystems, saveState, saveNow, flush, conflict, resolveConflict, accountReady, startNew, openSystem, renameSaved, removeSaved }
}
