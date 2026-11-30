'use client'

import { useEffect, useState } from 'react'

// Cut mode (the scissors button): the screen dims except for the connection
// lines, and clicking a line cuts it. Escape or the button again leaves it.
export function useCutMode() {
  const [isCutMode, setIsCutMode] = useState(false)
  const [hoveredCut, setHoveredCut] = useState<number | null>(null) // index of the line under the pointer

  useEffect(() => {
    if (!isCutMode) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsCutMode(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isCutMode])

  const toggle = () => {
    setIsCutMode((on) => !on)
    setHoveredCut(null)
  }

  return { isCutMode, toggle, hoveredCut, setHoveredCut }
}
