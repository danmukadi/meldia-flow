'use client'

import { useState } from 'react'
import { useWindowSize } from '@/hooks/useWindowSize'
import type { BoardCard, Point } from '@/lib/flow/types'

// The map in the bottom-right corner: every card as a black block, the visible
// area as a white box, and a small plus at the center of the space. Click or
// drag on it to move the view there.
//
// The map shows only the area around the cards (plus padding), not the whole
// grid, so cards read bigger. It's always centered on the middle of the space,
// with as much room on one side as the other, and one scale for x and y.

const MAP_WIDTH = 240
const MAP_HEIGHT = 165
const PADDING = 1200 // grid px of empty space around the cards
const MIN_SPAN = 4000 // never zoom in tighter than this many grid px wide

interface MinimapProps {
  cards: BoardCard[]
  center: Point // the middle of the whole space
  panOffset: Point
  zoom: number
  onPan: (offset: Point) => void // a new pan offset (the parent keeps it in bounds)
}

export default function Minimap({ cards, center, panOffset, zoom, onPan }: MinimapProps) {
  const [isDragging, setIsDragging] = useState(false)
  const view = useWindowSize() // the grid canvas fills the window

  // The grid area the map shows.
  let halfW = 0, halfH = 0
  for (const c of cards) {
    halfW = Math.max(halfW, Math.abs(c.x - center.x), Math.abs(c.x + c.w - center.x))
    halfH = Math.max(halfH, Math.abs(c.y - center.y), Math.abs(c.y + c.h - center.y))
  }
  const aspect = MAP_WIDTH / MAP_HEIGHT
  let width = Math.max((halfW + PADDING) * 2, MIN_SPAN)
  let height = (halfH + PADDING) * 2
  if (width / height > aspect) height = width / aspect // grow the short side to match the map's shape
  else width = height * aspect
  const region = { x: center.x - width / 2, y: center.y - height / 2, scale: MAP_WIDTH / width }
  const toMap = (x: number, y: number) => ({ x: (x - region.x) * region.scale, y: (y - region.y) * region.scale })

  // The visible area, on the map.
  const viewTopLeft = toMap(-panOffset.x / zoom, -panOffset.y / zoom)
  const viewBox = {
    x: viewTopLeft.x,
    y: viewTopLeft.y,
    width: (view.width / zoom) * region.scale,
    height: (view.height / zoom) * region.scale,
  }

  // Center the view on the point under the pointer.
  const panTo = (e: React.MouseEvent) => {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
    const gridX = (e.clientX - rect.left) / region.scale + region.x - view.width / zoom / 2
    const gridY = (e.clientY - rect.top) / region.scale + region.y - view.height / zoom / 2
    onPan({ x: -gridX * zoom, y: -gridY * zoom })
  }

  return (
    <div className='absolute bottom-4 right-4 bg-gray-100 dark:bg-gray-800 rounded-lg shadow-md overflow-hidden p-2'>
      <div
        className={`relative overflow-hidden ${isDragging ? 'cursor-grabbing' : 'cursor-pointer'}`}
        style={{ width: `${MAP_WIDTH}px`, height: `${MAP_HEIGHT}px` }}
        onMouseDown={(e) => {
          if (e.button !== 0) return // left button drags the map
          e.stopPropagation()
          setIsDragging(true)
          panTo(e)
        }}
        onMouseMove={(e) => isDragging && panTo(e)}
        onMouseUp={() => setIsDragging(false)}
        onMouseLeave={() => setIsDragging(false)}
      >
        {/* Center of the space: a small gray plus, always in the map's middle */}
        <div className='absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none' aria-hidden='true'>
          <span className='absolute left-1/2 top-1/2 h-[7px] w-px -translate-x-1/2 -translate-y-1/2 bg-gray-400' />
          <span className='absolute left-1/2 top-1/2 h-px w-[7px] -translate-x-1/2 -translate-y-1/2 bg-gray-400' />
        </div>

        {/* Cards - black blocks (at least 3px so small cards stay visible) */}
        {cards.map((card) => {
          const { x, y } = toMap(card.x, card.y)
          return (
            <div
              key={card.id}
              className='absolute bg-black dark:bg-gray-200 dark:text-black pointer-events-none'
              style={{ left: `${x}px`, top: `${y}px`, width: `${Math.max(3, card.w * region.scale)}px`, height: `${Math.max(3, card.h * region.scale)}px` }}
            />
          )
        })}

        {/* Viewport indicator */}
        <div
          className='absolute border-2 border-white dark:border-gray-400 bg-white/50 dark:bg-white/10 pointer-events-none'
          style={{ left: `${viewBox.x}px`, top: `${viewBox.y}px`, width: `${viewBox.width}px`, height: `${viewBox.height}px` }}
        />
      </div>
    </div>
  )
}
