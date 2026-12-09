'use client'

import { useSyncExternalStore, type ReactNode } from 'react'

// Dark mode for the homepage: a small shared store (remembered in this browser) and a wrapper that puts
// the `dark` class on the page, which the `dark:` styles follow (see globals.css). It starts dark. The
// switch in the navbar (ThemeToggle) uses the same store.

type Theme = 'dark' | 'light'
const KEY = 'meldia-home-theme'
const listeners = new Set<() => void>()
let chosen: Theme | null = null // what was picked this visit (kept even if the browser won't store it)

function read(): Theme {
  if (chosen) return chosen
  try {
    return localStorage.getItem(KEY) === 'light' ? 'light' : 'dark'
  } catch {
    return 'dark'
  }
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

export function useHomeTheme(): [Theme, () => void] {
  const theme = useSyncExternalStore(subscribe, read, () => 'dark' as Theme)
  const toggle = () => {
    chosen = theme === 'dark' ? 'light' : 'dark'
    try { localStorage.setItem(KEY, chosen) } catch {}
    listeners.forEach(listener => listener())
  }
  return [theme, toggle]
}

export default function HomeTheme({ children }: { children: ReactNode }) {
  const [theme] = useHomeTheme()
  return <div className={theme === 'dark' ? 'dark' : ''}>{children}</div>
}
