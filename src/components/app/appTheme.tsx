'use client'

import { useSyncExternalStore, type ReactNode } from 'react'

// Dark mode for the app: a small shared store (remembered in this browser) and a wrapper that puts the
// `dark` class around the app, which the `dark:` styles follow (see globals.css). It starts dark. The
// switch is the sun / moon button in the Command Center's column of buttons.

type Theme = 'dark' | 'light'
const KEY = 'meldia-app-theme'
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

export function useAppTheme(): [Theme, () => void] {
  const theme = useSyncExternalStore(subscribe, read, () => 'dark' as Theme)
  const toggle = () => {
    chosen = theme === 'dark' ? 'light' : 'dark'
    try { localStorage.setItem(KEY, chosen) } catch {}
    listeners.forEach(listener => listener())
  }
  return [theme, toggle]
}

export function AppThemeShell({ children }: { children: ReactNode }) {
  const [theme] = useAppTheme()
  return <div className={`flex-1 ${theme === 'dark' ? 'dark bg-gray-950 text-gray-200 [color-scheme:dark]' : ''}`}>{children}</div>
}
