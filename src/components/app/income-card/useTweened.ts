'use client'

import { useEffect, useRef, useState } from 'react'

// Smoothly moves a list of numbers from their current values to new targets
// whenever `targets` changes (fast at first, easing into the end). Used to grow
// and shrink the funnel's blocks between periods.
export default function useTweened(targets: number[], duration = 700) {
  const [values, setValues] = useState(targets)
  const valuesRef = useRef(targets) // what's on screen now, so a mid-animation click starts from there
  const key = targets.join(',')

  useEffect(() => {
    const to = key.split(',').map(Number)
    const from = valuesRef.current
    if (from.length === to.length && from.every((v, i) => v === to[i])) return

    // Respect the OS "reduce motion" setting: jump straight to the new values.
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame = 0
    const start = performance.now()

    const tick = (now: number) => {
      const t = reduceMotion ? 1 : Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - t, 3) // ease-out cubic
      const current = to.map((v, i) => (from[i] ?? v) + (v - (from[i] ?? v)) * eased)
      valuesRef.current = current
      setValues(current)
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)

    return () => cancelAnimationFrame(frame)
  }, [key, duration])

  return values
}
