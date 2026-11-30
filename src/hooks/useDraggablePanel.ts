'use client'

import { useRef, useState } from 'react'
import type { Point } from '@/lib/flow/types'

// A floating panel the user can drag around the screen (the Command Center).
// `position` null = its default spot. Buttons and anything marked
// data-no-drag inside it keep their own clicks. It stays fully on screen.
export function useDraggablePanel() {
  const [position, setPosition] = useState<Point | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const grab = useRef({ x: 0, y: 0, w: 0, h: 0 })

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, [data-no-drag]')) return
    const rect = e.currentTarget.getBoundingClientRect()
    grab.current = { x: e.clientX - rect.left, y: e.clientY - rect.top, w: rect.width, h: rect.height }
    e.currentTarget.setPointerCapture(e.pointerId)
    setIsDragging(true)
  }
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return
    const { x, y, w, h } = grab.current
    setPosition({
      x: Math.min(Math.max(e.clientX - x, 0), window.innerWidth - w),
      y: Math.min(Math.max(e.clientY - y, 0), window.innerHeight - h),
    })
  }
  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return
    e.currentTarget.releasePointerCapture(e.pointerId)
    setIsDragging(false)
  }

  return {
    position,
    isDragging,
    reset: () => setPosition(null),
    handlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp },
  }
}
