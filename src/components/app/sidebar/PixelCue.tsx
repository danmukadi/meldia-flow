'use client'

import { useEffect, useState } from 'react'

// A tiny 8-bit animation, simpler than the CheckerLoader: a handful of gray
// squares with one black square stepping through them. `glow` freezes it and
// lights the square gold (a hovered fix on the Results tab). With reduced
// motion it holds still.
const SQUARE = 6 // px
const GAP = 2 // px
const STEP_MS = 260

// Where the lit square goes, by shape. Cells are numbered row by row.
const SHAPES = {
  row: { columns: 3, cells: 3, path: [0, 1, 2, 1] }, // back and forth
  square: { columns: 2, cells: 4, path: [0, 1, 3, 2] }, // around the four
  column: { columns: 1, cells: 3, path: [2, 1, 0, 1] }, // up and down
}
export type PixelShape = keyof typeof SHAPES

export default function PixelCue({ shape, glow = false }: { shape: PixelShape; glow?: boolean }) {
  const [tick, setTick] = useState(0)

  useEffect(() => {
    if (glow || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = setInterval(() => setTick(t => t + 1), STEP_MS)
    return () => clearInterval(id)
  }, [glow])

  const { columns, cells, path } = SHAPES[shape]
  const lit = path[tick % path.length]

  return (
    <div className='grid shrink-0' style={{ gridTemplateColumns: `repeat(${columns}, ${SQUARE}px)`, gap: GAP }} aria-hidden='true'>
      {Array.from({ length: cells }, (_, cell) => (
        <span
          key={cell}
          className={`${cell === lit ? (glow ? 'bg-mygold' : 'bg-black dark:bg-gray-200 dark:text-black') : 'bg-gray-300 dark:bg-gray-700'} ${cell === lit && glow ? 'relative z-10' : ''}`}
          style={{ width: SQUARE, height: SQUARE, ...(cell === lit && glow ? { boxShadow: '0 0 8px 2px rgba(255, 199, 0, 0.9)' } : null) }}
        />
      ))}
    </div>
  )
}
