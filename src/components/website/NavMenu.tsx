'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { useHomeTheme } from './HomeTheme'

// The navbar's section links behind a hamburger, for windows 1200px wide and below. It closes on picking a
// link, Escape, a click elsewhere, or scrolling. At 500px and below the dark mode switch is in here too,
// and at 425px and below "Open the app".

export default function NavMenu({ links }: { links: { label: string; href: string }[] }) {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const [theme, toggleTheme] = useHomeTheme()

  useEffect(() => {
    if (!open) return
    const close = () => setOpen(false)
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') close() }
    const onPress = (event: PointerEvent) => { if (!box.current?.contains(event.target as Node)) close() }
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onPress)
    window.addEventListener('scroll', close, { passive: true })
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onPress)
      window.removeEventListener('scroll', close)
    }
  }, [open])

  return (
    <div ref={box} className='relative hidden max-[1201px]:block'>
      <button
        type='button'
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label={open ? 'Close menu' : 'Open menu'}
        className='flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-gray-300 text-gray-600 transition-colors hover:border-black hover:text-black dark:border-gray-600 dark:text-gray-300 dark:hover:border-gray-200 dark:hover:text-white'
      >
        <i className={`bx ${open ? 'bx-x' : 'bx-menu'} text-xl`}></i>
      </button>
      {open && (
        <div className='absolute right-0 top-full mt-3 flex w-52 flex-col rounded-2xl border border-gray-200 bg-white py-2 shadow-lg dark:border-gray-700 dark:bg-gray-950'>
          {links.map(link => (
            <a key={link.href} href={link.href} onClick={() => setOpen(false)} className='px-5 py-2.5 text-sm font-outfit text-gray-600 transition-colors hover:bg-gray-100 hover:text-black dark:text-gray-300 dark:hover:bg-white/10 dark:hover:text-white'>
              {link.label}
            </a>
          ))}
          <button type='button' onClick={toggleTheme} className='mt-2 hidden cursor-pointer items-center gap-2 border-t border-gray-200 px-5 pb-1 pt-3 text-left text-sm font-outfit text-gray-600 hover:text-black dark:border-gray-700 dark:text-gray-300 dark:hover:text-white max-[501px]:flex'>
            <i className={`bx ${theme === 'dark' ? 'bx-sun' : 'bx-moon'} text-lg`}></i>
            {theme === 'dark' ? 'Light mode' : 'Dark mode'}
          </button>
          <Link href='/app' className='mx-3 mb-1 mt-3 hidden justify-center rounded-full bg-black px-5 py-2 text-sm font-outfit text-white dark:bg-gray-200 dark:text-black max-[426px]:flex'>
            Open the app
          </Link>
        </div>
      )}
    </div>
  )
}
