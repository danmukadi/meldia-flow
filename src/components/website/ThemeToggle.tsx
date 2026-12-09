'use client'

import { useHomeTheme } from './HomeTheme'

// The dark mode switch for the navbar: a round button with a sun (go light) or a moon (go dark).
export default function ThemeToggle() {
  const [theme, toggle] = useHomeTheme()
  const dark = theme === 'dark'
  return (
    <button
      type='button'
      onClick={toggle}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={dark ? 'Light mode' : 'Dark mode'}
      className='flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-gray-300 text-gray-600 transition-colors hover:border-black hover:text-black dark:border-gray-600 dark:text-gray-300 dark:hover:border-gray-200 dark:hover:text-white'
    >
      <i className={`bx ${dark ? 'bx-sun' : 'bx-moon'} text-lg`}></i>
    </button>
  )
}
