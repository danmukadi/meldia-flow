'use client'

import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'

type Point = { x: number; y: number }

// Color sets. green = income card; red = expense card; blue = savings card; gold = jumpstart key (sits on a black card).
const TONES = {
  green: {
    ring: 'border-gray-300 dark:border-gray-700 hover:border-green-500 hover:bg-green-50',
    ringActive: 'border-green-500 bg-green-50 dark:bg-green-500/20',
    orb: 'bg-[radial-gradient(circle_at_35%_30%,#bbf7d0,#22c55e_45%,#15803d)] shadow-[0_0_8px_rgba(34,197,94,0.7),0_2px_4px_rgba(0,0,0,0.25)]',
    line: '#22c55e',
    lineGlow: '[filter:drop-shadow(0_0_4px_rgba(34,197,94,0.6))]',
  },
  red: {
    ring: 'border-gray-300 dark:border-gray-700 hover:border-red-500 hover:bg-red-50',
    ringActive: 'border-red-500 bg-red-50 dark:bg-red-500/20',
    orb: 'bg-[radial-gradient(circle_at_35%_30%,#fecaca,#ef4444_45%,#b91c1c)] shadow-[0_0_8px_rgba(239,68,68,0.7),0_2px_4px_rgba(0,0,0,0.25)]',
    line: '#ef4444',
    lineGlow: '[filter:drop-shadow(0_0_4px_rgba(239,68,68,0.6))]',
  },
  blue: {
    ring: 'border-gray-300 dark:border-gray-700 hover:border-blue-500 hover:bg-blue-50',
    ringActive: 'border-blue-500 bg-blue-50 dark:bg-blue-500/20',
    orb: 'bg-[radial-gradient(circle_at_35%_30%,#bfdbfe,#3b82f6_45%,#1d4ed8)] shadow-[0_0_8px_rgba(59,130,246,0.7),0_2px_4px_rgba(0,0,0,0.25)]',
    line: '#3B82F6',
    lineGlow: '[filter:drop-shadow(0_0_4px_rgba(59,130,246,0.6))]',
  },
  gold: {
    ring: 'border-yellow-400/40 hover:border-yellow-400 hover:bg-yellow-400/10',
    ringActive: 'border-yellow-400 bg-yellow-400/10',
    orb: 'bg-[radial-gradient(circle_at_35%_30%,#fef9c3,#facc15_45%,#a16207)] shadow-[0_0_10px_rgba(250,204,21,0.8),0_2px_4px_rgba(0,0,0,0.4)]',
    line: '#facc15',
    lineGlow: '[filter:drop-shadow(0_0_4px_rgba(250,204,21,0.7))]',
  },
} as const

// Orb (green by default, or gold) in a dashed circle. Press and drag on it to pull a line out to the
// pointer; letting go drops the line (nothing to connect to yet).
// onConnectEnd gets where the pointer was released, for hooking up real links later.
// onDrag (optional) gets the pointer's position while it's dragged.
export default function ConnectorOrb({ onConnectEnd, onDrag, tone = 'green', disabled = false }: { onConnectEnd?: (at: Point) => void; onDrag?: (at: Point) => void; tone?: keyof typeof TONES; disabled?: boolean }) {
  const t = TONES[tone]
  const orbRef = useRef<HTMLButtonElement>(null)
  const [drag, setDrag] = useState<{ from: Point; to: Point } | null>(null)

  const orbCenter = (): Point => {
    const rect = orbRef.current!.getBoundingClientRect()
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault()
    // keep receiving moves even when the pointer leaves the orb
    e.currentTarget.setPointerCapture(e.pointerId)
    setDrag({ from: orbCenter(), to: { x: e.clientX, y: e.clientY } })
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!drag) return
    setDrag({ from: drag.from, to: { x: e.clientX, y: e.clientY } })
    onDrag?.({ x: e.clientX, y: e.clientY }) // where the pointer is now (the homepage lights up what it's near)
  }

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!drag) return
    onConnectEnd?.({ x: e.clientX, y: e.clientY })
    setDrag(null)
  }

  // Smooth curve that leaves the orb sideways, like a cable.
  const curve = (from: Point, to: Point) => {
    const pull = Math.max(40, Math.abs(to.x - from.x) * 0.5)
    const dir = to.x >= from.x ? 1 : -1
    return `M ${from.x} ${from.y} C ${from.x + pull * dir} ${from.y}, ${to.x - pull * dir} ${to.y}, ${to.x} ${to.y}`
  }

  return (
    <>
      <button
        ref={orbRef}
        type='button'
        aria-label='Connect'
        title='Drag to connect'
        disabled={disabled}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => setDrag(null)}
        className={`group flex h-9 w-9 touch-none items-center justify-center rounded-full border border-dashed transition-colors disabled:pointer-events-none ${
          drag ? `cursor-grabbing ${t.ringActive}` : `cursor-grab ${t.ring}`
        }`}
      >
        {/* the orb: green ball with a highlight and a soft glow + drop shadow */}
        <span
          className={`h-3.5 w-3.5 rounded-full ${t.orb} transition-transform ${
            drag ? 'scale-125' : 'group-hover:scale-110'
          }`}
        ></span>
      </button>

      {/* The line being dragged out, drawn over the whole screen. Portaled to
          <body> so a zoomed/panned parent (like the app grid) can't shift or scale it. */}
      {drag && createPortal(
        <svg className='pointer-events-none fixed inset-0 z-50 h-full w-full overflow-visible' aria-hidden='true'>
          <path
            d={curve(drag.from, drag.to)}
            fill='none'
            stroke={t.line}
            strokeWidth={2}
            strokeLinecap='round'
            className={t.lineGlow}
          />
          <circle cx={drag.to.x} cy={drag.to.y} r={4} fill={t.line} />
        </svg>,
        document.body
      )}
    </>
  )
}
