'use client'

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'

// A way to place the pieces on a design page by hand, while developing. Wrap the page in
// <DragLayout page='name'>, and wrap each piece in <Draggable id='its-name'>: drag it, and where
// you leave it is saved (dev-layout/<page>.json, through /api/dev-layout) and kept across reloads.
// A piece's position is saved as how far it was moved from where the page's own layout put it, so
// it's easy to turn into proper layout later. Each piece's wrapper has a data-piece attribute with its
// name, so other things (like PieceLink) can find it on the page. In production none of this does anything.

type Positions = Record<string, { x: number; y: number }>
type Context = {
  positions: Positions
  setPosition: (id: string, at: { x: number; y: number }) => void
  save: () => void
}
const LayoutContext = createContext<Context | null>(null)

const DEV = process.env.NODE_ENV !== 'production'

export function DragLayout({ page, children }: { page: string; children: ReactNode }) {
  const [positions, setPositions] = useState<Positions>({})
  const latest = useRef(positions)
  useEffect(() => {
    latest.current = positions
  }, [positions])

  // load what was saved
  useEffect(() => {
    if (!DEV) return
    let cancelled = false
    fetch(`/api/dev-layout?page=${encodeURIComponent(page)}`)
      .then(r => r.json())
      .then(d => { if (!cancelled && d?.positions) setPositions(d.positions) })
      .catch(() => {})
    return () => { cancelled = true }
  }, [page])

  const post = (next: Positions) =>
    fetch('/api/dev-layout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ page, positions: next }) }).catch(() => {})

  const value: Context = {
    positions,
    setPosition: (id, at) => {
      latest.current = { ...latest.current, [id]: at }
      setPositions(latest.current)
    },
    save: () => { post(latest.current) },
  }

  if (!DEV) return <>{children}</>
  return (
    <LayoutContext.Provider value={value}>
      {children}
      {/* a small tool bar, for you only */}
      <div className='fixed bottom-4 right-4 z-[9999] flex items-center gap-3 rounded-full bg-black px-4 py-2 text-xs font-jetbrains-mono text-gray-300 shadow-lg'>
        <span>Drag the pieces: where you leave them is saved</span>
        <button
          type='button'
          onClick={() => { latest.current = {}; setPositions({}); post({}) }}
          className='rounded-full border border-gray-600 px-2.5 py-0.5 text-gray-300 transition-colors hover:border-white hover:text-white cursor-pointer'
        >
          Reset
        </button>
      </div>
    </LayoutContext.Provider>
  )
}

export function Draggable({ id, className = '', children }: { id: string; className?: string; children: ReactNode }) {
  const layout = useContext(LayoutContext)
  const [dragging, setDragging] = useState(false)
  const start = useRef<{ pointer: { x: number; y: number }; offset: { x: number; y: number }; moved: boolean } | null>(null)

  if (!DEV || !layout) return <div className={className} data-piece={id}>{children}</div>

  const at = layout.positions[id] ?? { x: 0, y: 0 }

  return (
    <div
      data-piece={id}
      className={`pointer-events-auto relative cursor-grab touch-none select-none outline-1 outline-offset-4 outline-gray-400 hover:outline-dashed active:cursor-grabbing ${dragging ? 'z-50 outline-dashed' : ''} ${className}`}
      style={{ transform: `translate(${at.x}px, ${at.y}px)` }}
      onPointerDown={e => {
        if (e.button !== 0) return
        e.currentTarget.setPointerCapture(e.pointerId)
        start.current = { pointer: { x: e.clientX, y: e.clientY }, offset: at, moved: false }
        setDragging(true)
      }}
      onPointerMove={e => {
        const s = start.current
        if (!s) return
        const dx = e.clientX - s.pointer.x
        const dy = e.clientY - s.pointer.y
        if (Math.abs(dx) + Math.abs(dy) > 3) s.moved = true
        layout.setPosition(id, { x: Math.round(s.offset.x + dx), y: Math.round(s.offset.y + dy) })
      }}
      onPointerUp={() => {
        if (!start.current) return
        const moved = start.current.moved
        start.current = null
        setDragging(false)
        if (moved) layout.save()
      }}
      onPointerCancel={() => { start.current = null; setDragging(false) }}
      // a drag that started on a link shouldn't follow it
      onClickCapture={e => { if (dragging || start.current?.moved) { e.preventDefault(); e.stopPropagation() } }}
    >
      {children}
      {dragging && (
        <span className='pointer-events-none absolute -top-7 left-0 whitespace-nowrap rounded bg-black px-1.5 py-0.5 text-[10px] font-jetbrains-mono text-white'>
          {id} · {at.x}, {at.y}
        </span>
      )}
    </div>
  )
}
