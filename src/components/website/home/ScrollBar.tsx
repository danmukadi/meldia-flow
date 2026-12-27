'use client'

import { useEffect, useRef, useState } from 'react'
import NavParts from './NavParts'

// The bar that follows down the page, from edge to edge. It slides in once the one above the hero has gone, and leaves
// when that's back. The line it watches for sits where that one ends.
export default function ScrollBar() {
  const line = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    if (!line.current) return
    const seen = new IntersectionObserver(([e]) => setShown(!e.isIntersecting && e.boundingClientRect.top < 0))
    seen.observe(line.current)
    return () => seen.disconnect()
  }, [])

  return (
    <>
      <div ref={line} aria-hidden className='-mt-px h-px shrink-0' />
      <div
        inert={!shown}
        className={`fixed inset-x-0 top-0 z-50 flex h-14 items-center justify-between border-b border-[#08213D]/15 bg-white px-4 font-geist-mono text-sm text-[#08213D] transition-[translate,visibility] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none sm:px-8 ${shown ? '' : 'invisible -translate-y-full'}`}
      >
        <NavParts />
      </div>
    </>
  )
}
