// Where to put a new component on the board.

import { PLACEMENT_GAP } from './constants'
import type { BoardCard, Point } from './types'

// A free spot for a new w x h component: right next to an existing card, never
// overlapping one. Tries spots beside every card (right, left, below, above;
// edge- and center-aligned) and takes the free one closest to `anchor`.
// Empty board: centered on the anchor.
export function findFreeSpot(cards: BoardCard[], w: number, h: number, anchor: Point): Point {
  const centered = { x: anchor.x - w / 2, y: anchor.y - h / 2 }
  if (!cards.length) return centered
  const overlaps = (x: number, y: number) =>
    cards.some(
      (c) =>
        x < c.x + c.w + PLACEMENT_GAP && x + w + PLACEMENT_GAP > c.x &&
        y < c.y + c.h + PLACEMENT_GAP && y + h + PLACEMENT_GAP > c.y
    )
  const candidates = cards.flatMap((c) => {
    const right = c.x + c.w + PLACEMENT_GAP, left = c.x - PLACEMENT_GAP - w
    const below = c.y + c.h + PLACEMENT_GAP, above = c.y - PLACEMENT_GAP - h
    const midY = c.y + c.h / 2 - h / 2, midX = c.x + c.w / 2 - w / 2
    return [
      { x: right, y: c.y }, { x: right, y: midY },
      { x: left, y: c.y }, { x: left, y: midY },
      { x: c.x, y: below }, { x: midX, y: below },
      { x: c.x, y: above }, { x: midX, y: above },
    ]
  })
  const dist = (p: Point) => Math.hypot(p.x + w / 2 - anchor.x, p.y + h / 2 - anchor.y)
  const free = candidates.filter((p) => !overlaps(p.x, p.y)).sort((p, q) => dist(p) - dist(q))
  return free[0] ?? centered
}
