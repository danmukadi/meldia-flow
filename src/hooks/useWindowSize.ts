'use client'

import { useSyncExternalStore } from 'react'

// The browser window's size, kept up to date on resize. 0 x 0 on the server.
type Size = { width: number; height: number }
const SERVER_SIZE: Size = { width: 0, height: 0 }
let current: Size = SERVER_SIZE

const read = (): Size => {
  if (current.width !== window.innerWidth || current.height !== window.innerHeight) {
    current = { width: window.innerWidth, height: window.innerHeight }
  }
  return current
}
const subscribe = (onChange: () => void) => {
  window.addEventListener('resize', onChange)
  return () => window.removeEventListener('resize', onChange)
}

export function useWindowSize(): Size {
  return useSyncExternalStore(subscribe, read, () => SERVER_SIZE)
}
