'use client'

import { useEffect, useRef, useState } from 'react'

// Counts from the previous value to the new one whenever `value` changes:
// up when it grows, down when it shrinks. Fast at first, easing into the end.
export default function AnimatedNumber({
  value,
  format = (n) => String(Math.round(n)),
  duration = 700,
  className,
}: {
  value: number
  format?: (n: number) => string
  duration?: number // ms
  className?: string
}) {
  const [display, setDisplay] = useState(value)
  const displayRef = useRef(value) // what's on screen right now, so a mid-count click starts from there

  useEffect(() => {
    const from = displayRef.current
    const to = value
    if (from === to) return

    // Respect the OS "reduce motion" setting: jump straight to the new value.
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame = 0
    const start = performance.now()

    const tick = (now: number) => {
      const t = reduceMotion ? 1 : Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - t, 3) // ease-out cubic
      const current = from + (to - from) * eased
      displayRef.current = current
      setDisplay(current)
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)

    return () => cancelAnimationFrame(frame)
  }, [value, duration])

  return <span className={className}>{format(display)}</span>
}
