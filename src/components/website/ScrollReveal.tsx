'use client'

import { useEffect, useRef, type ReactNode } from 'react'

// Brings things in as they're scrolled to. Anything inside marked `data-reveal` starts hidden and gets
// `data-shown` once it's on screen (just the once); the looks are in globals.css under "homepage motion".
// Outside this wrapper `data-reveal` does nothing, so the same sections stay visible on other pages.

export default function ScrollReveal({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          // wait for it, unless it's already above the screen (the page opened further down)
          if (!entry.isIntersecting && entry.boundingClientRect.top > 0) continue
          entry.target.setAttribute('data-shown', '')
          observer.unobserve(entry.target)
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    )
    box.current?.querySelectorAll('[data-reveal]').forEach(element => observer.observe(element))
    return () => observer.disconnect()
  }, [])

  return <div ref={box} className='reveals'>{children}</div>
}
