import { useSyncExternalStore } from 'react'

// What the feedback prompts remember on this device: how many times the system was
// run, and which prompts have been answered (so nobody is asked twice). It's only a
// count and some flags, never anything from the board. `localStorage` can be
// unavailable (private windows), so the state also lives in memory.

const KEY = 'flowFeedback'

export interface FeedbackState {
  runs: number
  done: string[] // 'verdict', 'wish', 'fix:<id>'
}

const EMPTY: FeedbackState = { runs: 0, done: [] }
let current: FeedbackState | null = null
const listeners = new Set<() => void>()

function load(): FeedbackState {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (raw && Number.isInteger(raw.runs) && Array.isArray(raw.done)) {
      return { runs: Math.min(1000, Math.max(0, raw.runs)), done: raw.done.filter((d: unknown) => typeof d === 'string').slice(0, 50) }
    }
  } catch {
    // unavailable or unreadable: start fresh
  }
  return EMPTY
}

export const getFeedbackState = (): FeedbackState => (current ??= load())

function update(next: FeedbackState) {
  current = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    // memory only
  }
  listeners.forEach((l) => l())
}

export const countRun = () => update({ ...getFeedbackState(), runs: getFeedbackState().runs + 1 })

export const markDone = (key: string) => {
  const state = getFeedbackState()
  if (!state.done.includes(key)) update({ ...state, done: [...state.done, key] })
}

export const useFeedbackState = () =>
  useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    getFeedbackState,
    () => EMPTY,
  )

// Which prompt (if any) the results should ask now: the verdict until it's been
// answered, then, from the second run, the open question.
export function resultsPrompt(state: FeedbackState): 'verdict' | 'wish' | null {
  if (!state.done.includes('verdict')) return 'verdict'
  if (state.runs >= 2 && !state.done.includes('wish')) return 'wish'
  return null
}
