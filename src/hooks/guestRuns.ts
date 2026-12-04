import { RUN_LIMITS } from '@/lib/flow/constants'

// A guest's runs this visit, counted in the tab (it resets when the tab closes, which
// is fine: it's a nudge, not a lock). A signed-in account's runs are counted on the
// server instead (src/server/runs.ts).

const KEY = 'flowGuestRuns'
let memory = 0 // when tab storage isn't available

export function guestRunsUsed(): number {
  try {
    const n = Number(sessionStorage.getItem(KEY))
    return Number.isInteger(n) && n >= 0 ? Math.max(n, memory) : memory
  } catch {
    return memory
  }
}

export const guestHasRunsLeft = () => guestRunsUsed() < RUN_LIMITS.guest

export function countGuestRun() {
  memory = guestRunsUsed() + 1
  try {
    sessionStorage.setItem(KEY, String(memory))
  } catch {
    // memory only
  }
}
