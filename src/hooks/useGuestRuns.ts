'use client'

import { useState } from 'react'

// How many times a guest (not signed up) has run a system. After FREE_GUEST_RUNS,
// running again asks them to sign up. Counted in this browser only - a soft
// limit for v1; the real limit will be enforced on the server.
export const FREE_GUEST_RUNS = 2
const KEY = 'flowGuestRuns'

const read = () => {
  try {
    return Number(window.localStorage.getItem(KEY)) || 0
  } catch {
    return 0
  }
}

export function useGuestRuns() {
  const [runs, setRuns] = useState(() => (typeof window === 'undefined' ? 0 : read()))
  const countRun = () => {
    const next = read() + 1
    try {
      window.localStorage.setItem(KEY, String(next))
    } catch {
      // storage blocked: the count just won't persist
    }
    setRuns(next)
  }
  return { runs, hasFreeRun: runs < FREE_GUEST_RUNS, countRun }
}
