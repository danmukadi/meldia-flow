'use client'

import { useEffect, useRef } from 'react'
import Sterling from '../Sterling'

// Sterling talking, at the top of the results and of each suggestion: his voice is two lines weaving, in his two colors.
// Every syllable starts at him and travels to the other end of the sidebar, fading as it goes, and he bobs with it.
// Between phrases the lines settle into one. While he's `thinking` he's quiet. With reduced motion it's a still picture.

const WIDTH = 263 // fills the sidebar's width beside him
const HEIGHT = 28
const MIDDLE = HEIGHT / 2
const TRAVEL = 0.9 // seconds for a sound to cross from him to the far end
const FLAT = `M2 ${MIDDLE}H${WIDTH - 2}`
const LINES = [
  { color: '#0D6EFD', shift: Math.PI * 0.8 },
  { color: '#FFC700', shift: 0 },
]

// How loud he is (0 to 1), in seconds since he started: syllables, in phrases with short pauses between them.
const loudness = (t: number) => {
  if (t <= 0) return 0
  const syllables = 0.6 * Math.sin(t * 7.5) ** 2 + 0.4 * Math.sin(t * 4.3 + 1) ** 2
  const phrase = Math.min(1, Math.max(0, Math.sin(t * 1.3 + 0.6) * 1.6 + 0.9))
  return syllables * phrase * Math.min(1, t * 4)
}

// One line, point by point. Further along, the sound is heard later and quieter.
const line = (t: number, shift: number) =>
  'M' +
  Array.from({ length: 89 }, (_, i) => {
    const along = i / 88
    const height = 11 * loudness(t - along * TRAVEL) * (1 - along) ** 0.8 * Math.min(1, along * 8) // flat where it leaves him
    return `${(2 + along * (WIDTH - 4)).toFixed(1)} ${(MIDDLE + height * Math.sin(along * 34 - t * 11 + shift)).toFixed(1)}`
  }).join('L')

export default function SterlingTalking({ thinking = false }: { thinking?: boolean }) {
  const sterling = useRef<HTMLDivElement>(null)
  const voice = useRef<SVGSVGElement>(null)

  useEffect(() => {
    if (thinking) return
    const body = sterling.current
    const lines = [...(voice.current?.children ?? [])]
    const draw = (t: number) => lines.forEach((path, i) => path.setAttribute('d', line(t, LINES[i].shift)))
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return draw(1.4)
    let frame = 0
    let start = 0
    const tick = (now: number) => {
      start ||= now
      const t = (now - start) / 1000
      const loud = loudness(t)
      draw(t)
      if (body) body.style.transform = `scale(${(1 + 0.05 * loud).toFixed(3)}, ${(1 - 0.09 * loud).toFixed(3)})`
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      if (body) body.style.transform = ''
      lines.forEach(path => path.setAttribute('d', FLAT))
    }
  }, [thinking])

  return (
    <div className='flex items-center gap-3'>
      <div ref={sterling} className='origin-bottom'>
        <Sterling size={28} thinking={thinking} />
      </div>
      <div className='min-w-0 flex-1 overflow-hidden' aria-hidden='true'>
        <svg ref={voice} width={WIDTH} height={HEIGHT} className='mx-auto block'>
          {LINES.map(({ color }) => (
            <path key={color} d={FLAT} fill='none' stroke={color} strokeWidth={3} strokeLinecap='round' strokeLinejoin='round' />
          ))}
        </svg>
      </div>
    </div>
  )
}
