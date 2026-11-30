'use client'

import { useEffect, useState } from 'react'
import type { Point } from '@/lib/flow/types'

// The grid's camera: how far it's panned and how far it's zoomed.
//   - clamp: keeps the grid filling the screen (no panning past its edges)
//   - flyTo: smooth pan + zoom onto a grid point
//   - handleWheel: zoom toward the pointer
//   - startPan: drag-to-pan (middle button, or left click while Space is held)
//   - isSpaceHeld: Space is down (ignored while typing in a field)
// The visible area is the window (the grid canvas fills it).

const MIN_ZOOM = 0.4
const MAX_ZOOM = 1.5
const FLY_MS = 650

export function useViewport({ gridWidth, gridHeight }: { gridWidth: number; gridHeight: number }) {
  const [panOffset, setPanOffset] = useState<Point>({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(MIN_ZOOM) // starts fully zoomed out
  const [isPanning, setIsPanning] = useState(false)
  const [isSpaceHeld, setIsSpaceHeld] = useState(false)

  // Keep the grid covering the screen at this zoom.
  const clamp = (offset: Point, atZoom: number): Point => ({
    x: Math.min(Math.max(offset.x, window.innerWidth - gridWidth * atZoom), 0),
    y: Math.min(Math.max(offset.y, window.innerHeight - gridHeight * atZoom), 0),
  })

  // Screen point -> grid point.
  const toGridPoint = (clientX: number, clientY: number): Point => ({
    x: (clientX - panOffset.x) / zoom,
    y: (clientY - panOffset.y) / zoom,
  })

  // Put a grid point in the middle of the screen right away (at the current zoom).
  const centerOn = (gx: number, gy: number) =>
    setPanOffset(clamp({ x: window.innerWidth / 2 - gx * zoom, y: window.innerHeight / 2 - gy * zoom }, zoom))

  // Smoothly pan + zoom so the grid point (gx, gy) ends up in the middle of the screen.
  const flyTo = (gx: number, gy: number, targetZoom: number) => {
    const fromZoom = zoom
    const fromPan = panOffset
    const toPan = clamp({ x: window.innerWidth / 2 - gx * targetZoom, y: window.innerHeight / 2 - gy * targetZoom }, targetZoom)
    let start: number | null = null // taken from the first animation frame
    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2) // ease-in-out cubic
    const step = (now: number) => {
      if (start === null) start = now
      const t = Math.min(1, (now - start) / FLY_MS)
      const k = ease(t)
      setZoom(fromZoom + (targetZoom - fromZoom) * k)
      setPanOffset({ x: fromPan.x + (toPan.x - fromPan.x) * k, y: fromPan.y + (toPan.y - fromPan.y) * k })
      if (t < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }

  // Scroll wheel: zoom, keeping the grid point under the pointer in place.
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault()
    const newZoom = Math.min(Math.max(MIN_ZOOM, zoom - e.deltaY * 0.001), MAX_ZOOM)
    const gridX = (e.clientX - panOffset.x) / zoom
    const gridY = (e.clientY - panOffset.y) / zoom
    setPanOffset(clamp({ x: e.clientX - gridX * newZoom, y: e.clientY - gridY * newZoom }, newZoom))
    setZoom(newZoom)
  }

  // Drag-to-pan from this mouse press until that button is released. Listens on
  // window so the pan keeps going even over panels.
  const startPan = (e: React.MouseEvent) => {
    const button = e.button
    const start = { x: e.clientX, y: e.clientY }
    const from = panOffset
    const atZoom = zoom
    setIsPanning(true)
    const handleMove = (ev: MouseEvent) => {
      setPanOffset(clamp({ x: from.x + ev.clientX - start.x, y: from.y + ev.clientY - start.y }, atZoom))
    }
    const handleUp = (ev: MouseEvent) => {
      if (ev.button !== button) return
      setIsPanning(false)
      window.removeEventListener('mousemove', handleMove)
      window.removeEventListener('mouseup', handleUp)
    }
    window.addEventListener('mousemove', handleMove)
    window.addEventListener('mouseup', handleUp)
  }

  // Space held down (for Space + drag panning). Ignored while typing in a field.
  useEffect(() => {
    const typing = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement
      return el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable
    }
    const down = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || typing(e)) return
      e.preventDefault() // no page scroll / button press
      setIsSpaceHeld(true)
    }
    const up = (e: KeyboardEvent) => {
      if (e.code === 'Space') setIsSpaceHeld(false)
    }
    const reset = () => setIsSpaceHeld(false) // e.g. window loses focus mid-press
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', reset)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', reset)
    }
  }, [])

  return { panOffset, setPanOffset, zoom, isPanning, isSpaceHeld, clamp, toGridPoint, centerOn, flyTo, handleWheel, startPan }
}
