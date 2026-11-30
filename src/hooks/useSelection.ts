'use client'

import { useEffect, useState } from 'react'
import type { BoardCard, Point } from '@/lib/flow/types'

// Selecting and dragging components on the grid.
//   - left-drag on empty grid draws a selection window; components it touches
//     become selected (Shift adds to the selection)
//   - left-drag a component moves it, or the whole selection if it's selected
//   - Shift+click a component adds/removes it; a click on empty grid or Escape clears

interface Options {
  toGridPoint: (clientX: number, clientY: number) => Point
  selectableCards: BoardCard[]
  positionOf: (id: string) => Point | null
  onDragStart: () => void // once per drag, on the first move (e.g. record an undo step)
  onDrag: (starts: Map<string, Point>, dx: number, dy: number) => void
}

export function useSelection({ toGridPoint, selectableCards, positionOf, onDragStart, onDrag }: Options) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [marquee, setMarquee] = useState<{ x1: number; y1: number; x2: number; y2: number } | null>(null) // screen px

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedIds(new Set())
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // Left-press on a component: drag it (or the whole selection). Buttons keep their clicks.
  const handleComponentMouseDown = (e: React.MouseEvent, id: string) => {
    if (e.button !== 0) return
    e.stopPropagation()
    if ((e.target as HTMLElement).closest('button')) return
    e.preventDefault()
    if (e.shiftKey) {
      setSelectedIds((prev) => {
        const next = new Set(prev)
        if (next.has(id)) next.delete(id)
        else next.add(id)
        return next
      })
      return
    }
    const group = selectedIds.has(id) ? [...selectedIds] : [id]
    if (!selectedIds.has(id)) setSelectedIds(new Set())
    const starts = new Map<string, Point>()
    for (const gid of group) {
      const pos = positionOf(gid)
      if (pos) starts.set(gid, pos)
    }
    const start = toGridPoint(e.clientX, e.clientY)
    let moved = false
    const handleMove = (ev: MouseEvent) => {
      const p = toGridPoint(ev.clientX, ev.clientY)
      if (!moved) {
        moved = true
        onDragStart()
      }
      onDrag(starts, p.x - start.x, p.y - start.y)
    }
    const handleUp = () => {
      window.removeEventListener('mousemove', handleMove)
      window.removeEventListener('mouseup', handleUp)
    }
    window.addEventListener('mousemove', handleMove)
    window.addEventListener('mouseup', handleUp)
  }

  // Left-press on empty grid: draw a selection window.
  const handleGridMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return
    const keep = e.shiftKey ? new Set(selectedIds) : new Set<string>()
    const x1 = e.clientX, y1 = e.clientY
    setMarquee({ x1, y1, x2: x1, y2: y1 })
    const handleMove = (ev: MouseEvent) => setMarquee({ x1, y1, x2: ev.clientX, y2: ev.clientY })
    const handleUp = (ev: MouseEvent) => {
      window.removeEventListener('mousemove', handleMove)
      window.removeEventListener('mouseup', handleUp)
      setMarquee(null)
      // a click (no real drag) just clears the selection
      if (Math.abs(ev.clientX - x1) < 4 && Math.abs(ev.clientY - y1) < 4) {
        setSelectedIds(keep)
        return
      }
      const a = toGridPoint(Math.min(x1, ev.clientX), Math.min(y1, ev.clientY))
      const b = toGridPoint(Math.max(x1, ev.clientX), Math.max(y1, ev.clientY))
      const hit = selectableCards.filter((c) => c.x < b.x && c.x + c.w > a.x && c.y < b.y && c.y + c.h > a.y)
      setSelectedIds(new Set([...keep, ...hit.map((c) => c.id)]))
    }
    window.addEventListener('mousemove', handleMove)
    window.addEventListener('mouseup', handleUp)
  }

  return { selectedIds, marquee, handleComponentMouseDown, handleGridMouseDown }
}
