'use client'

import { useEffect, useState } from 'react'
import HeroNav from './hero/HeroNav'

// A second copy of the navbar that hangs at the top of the window once you've scrolled past the page's
// own one: it slides down, and slides away again back at the top.

const SHOW_AFTER = 80 // px scrolled (the page's own navbar is 72px tall)

export default function StickyNav() {
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const check = () => setShown(window.scrollY > SHOW_AFTER)
    const first = requestAnimationFrame(check) // the page may load already scrolled
    window.addEventListener('scroll', check, { passive: true })
    return () => {
      cancelAnimationFrame(first)
      window.removeEventListener('scroll', check)
    }
  }, [])

  return (
    // above the page's grain; while hidden it can't be clicked or tabbed to
    <div className={`fixed inset-x-0 top-0 z-[6000] h-[4.5rem] border-b border-gray-200 bg-white/85 backdrop-blur transition-transform duration-300 dark:border-gray-600 dark:bg-black/85 ${shown ? 'translate-y-0' : '-translate-y-[calc(100%+1px)]'}`} inert={!shown}>
      <HeroNav />
    </div>
  )
}
