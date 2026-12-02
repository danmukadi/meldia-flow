'use client'

import { useEffect, useState } from 'react'

// 8-bit voice animation, like the sound bars on a phone call: a line of small
// gold squares across the space beside Goldie, out to the other end of the
// sidebar. When she talks, the line swells into a big wave in the middle,
// tapering off to either side; between words it flattens back to a line. With
// reduced motion it holds still.
const COLUMNS = 66 // fills the sidebar's width beside Goldie
const ROWS = 7 // odd, so there's a middle row the wave grows out of
const SQUARE = 3 // px
const GAP = 1 // px
const STEP_MS = 80
const MIDDLE = (ROWS - 1) / 2
const CENTER = (COLUMNS - 1) / 2
const SPREAD = COLUMNS * 0.16 // how wide the swell is, in columns

// How loud she is at a given step (0 to 1): quick syllables, rising and falling
// in phrases with pauses between them.
const loudness = (tick: number) => {
  const syllables = 0.5 * Math.abs(Math.sin(tick * 1.3)) + 0.5 * Math.abs(Math.sin(tick * 0.47 + 2))
  const phrase = Math.min(1, Math.max(0, Math.sin(tick * 0.09 + 1) + 0.75))
  return syllables * phrase
}

// How far a column reaches from the middle row (0 to MIDDLE): the loudness,
// shaped into a bell around the center, with a little shimmer per column.
const reach = (column: number, tick: number) => {
  const bell = Math.exp(-(((column - CENTER) / SPREAD) ** 2))
  const shimmer = 0.75 + 0.25 * Math.sin(tick * 1.7 + column * 2.3)
  return Math.min(MIDDLE, Math.floor(bell * loudness(tick) * shimmer * 1.6 * (MIDDLE + 0.99)))
}

export default function VoiceBars() {
  const [tick, setTick] = useState(0)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = setInterval(() => setTick(t => t + 1), STEP_MS)
    return () => clearInterval(id)
  }, [])

  return (
    <div className='min-w-0 flex-1 overflow-hidden' aria-hidden='true'>
      <div className='mx-auto grid w-max' style={{ gridTemplateColumns: `repeat(${COLUMNS}, ${SQUARE}px)`, gap: GAP }}>
        {Array.from({ length: ROWS * COLUMNS }, (_, cell) => {
          const row = Math.floor(cell / COLUMNS), column = cell % COLUMNS
          const lit = Math.abs(row - MIDDLE) <= reach(column, tick)
          return <span key={cell} className={lit ? 'bg-mygold' : ''} style={{ width: SQUARE, height: SQUARE }} />
        })}
      </div>
    </div>
  )
}
