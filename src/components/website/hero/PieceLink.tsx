'use client'

import { useEffect, useRef } from 'react'

// A line between two pieces on the page (found by their data-piece names, see Draggable), from an edge
// of one to an edge of the other, in the app's link style: a single colour with a soft glow, running
// in straight horizontal and vertical stretches with clear rounded turns (not a smooth curve).
//   - Both ends on the same side (left and left): it goes out to that side of the pieces, along the
//     margin, and back in, so it runs down the side of the page and never through the middle, where
//     the words are.
//   - Ends on opposite sides (right edge of one, left edge of the other): it goes across, steps up or
//     down halfway, and carries on (a straight line if the two are level).
// It follows the pieces wherever they are (while they're dragged, too).

type Edge = 'left' | 'right' | 'top' | 'bottom'
type Point = { x: number; y: number }

const OUT = 60 // how far (at most) a same-side line runs out beyond the pieces, px
const ROUND = 16 // how round the turns are (the radius), px
const KEEP_CLEAR = 24 // a line stays this far from the edge of the window

// where on a piece's box a line meets it: the middle of its left or right edge, a little way in behind
// the piece (the lines are drawn under the pieces), so the end dot is hidden and nothing sticks out of the edge
const TUCK = 8
const attach = (box: DOMRect, edge: Edge): Point => {
  if (edge === 'top') return { x: box.left + box.width / 2, y: box.top + TUCK }
  if (edge === 'bottom') return { x: box.left + box.width / 2, y: box.bottom - TUCK }
  return { x: edge === 'left' ? box.left + TUCK : box.right - TUCK, y: box.top + box.height / 2 }
}

// From the top or bottom edge of one piece to the top or bottom edge of another: up or down, a step
// across halfway, and on (a straight line if the two are in line).
function routeVertical(start: Point, end: Point): string {
  if (Math.abs(end.x - start.x) < 1) return `M ${start.x} ${start.y} V ${end.y}`
  const mid = (start.y + end.y) / 2
  const heading = end.y >= start.y ? 1 : -1 // which way it goes, down or up
  const across = end.x >= start.x ? 1 : -1 // which way it steps across
  const r = Math.min(ROUND, Math.abs(end.x - start.x) / 2, Math.abs(end.y - start.y) / 2)
  const first = (heading === 1) === (across === -1) ? 1 : 0
  return [
    `M ${start.x} ${start.y}`,
    `V ${mid - heading * r}`,
    `A ${r} ${r} 0 0 ${first} ${start.x + across * r} ${mid}`,
    `H ${end.x - across * r}`,
    `A ${r} ${r} 0 0 ${1 - first} ${end.x} ${mid + heading * r}`,
    `V ${end.y}`,
  ].join(' ')
}

function route(start: Point, end: Point, fromEdge: Edge, toEdge: Edge): string {
  if ((fromEdge === 'top' || fromEdge === 'bottom') && (toEdge === 'top' || toEdge === 'bottom')) return routeVertical(start, end)
  const down = end.y >= start.y
  const sign = down ? 1 : -1
  const turn = down ? 0 : 1 // which way the turns go round, going out to the left
  if (fromEdge === toEdge) {
    // out to the side, along, and back in
    const toLeft = fromEdge === 'left'
    const near = toLeft ? Math.min(start.x, end.x) : Math.max(start.x, end.x)
    const room = toLeft ? near - KEEP_CLEAR : window.innerWidth - near - KEEP_CLEAR
    const out = Math.max(ROUND + 6, Math.min(OUT, room))
    const channel = toLeft ? near - out : near + out
    const r = Math.min(ROUND, Math.abs(end.y - start.y) / 2)
    const dir = toLeft ? -1 : 1 // which way it goes out
    const sweep = toLeft ? turn : 1 - turn
    return [
      `M ${start.x} ${start.y}`,
      `H ${channel - dir * r}`,
      `A ${r} ${r} 0 0 ${sweep} ${channel} ${start.y + sign * r}`,
      `V ${end.y - sign * r}`,
      `A ${r} ${r} 0 0 ${sweep} ${channel - dir * r} ${end.y}`,
      `H ${end.x}`,
    ].join(' ')
  }
  // across, a step halfway, and on
  if (Math.abs(end.y - start.y) < 1) return `M ${start.x} ${start.y} H ${end.x}`
  const mid = (start.x + end.x) / 2
  const heading = end.x >= start.x ? 1 : -1 // which way it goes across
  const r = Math.min(ROUND, Math.abs(end.y - start.y) / 2, Math.abs(end.x - start.x) / 2)
  // going across then turning down is a clockwise turn heading right and counterclockwise heading left (and the reverse going up)
  const first = (heading === 1) === down ? 1 : 0
  const second = 1 - first
  return [
    `M ${start.x} ${start.y}`,
    `H ${mid - heading * r}`,
    `A ${r} ${r} 0 0 ${first} ${mid} ${start.y + sign * r}`,
    `V ${end.y - sign * r}`,
    `A ${r} ${r} 0 0 ${second} ${mid + heading * r} ${end.y}`,
    `H ${end.x}`,
  ].join(' ')
}

export default function PieceLink({ from, to, fromEdge = 'left', toEdge = 'left', color = '#facc15' }: {
  from: string
  to: string
  fromEdge?: Edge
  toEdge?: Edge
  color?: string // default gold, the colour of the system's links in the app
}) {
  const path = useRef<SVGPathElement>(null)
  const dotA = useRef<SVGCircleElement>(null)
  const dotB = useRef<SVGCircleElement>(null)
  const svg = useRef<SVGSVGElement>(null)

  // the pieces are measured on every frame (the pieces move when dragged, and when the window changes)
  useEffect(() => {
    let frame = 0
    const tick = () => {
      frame = requestAnimationFrame(tick)
      const a = document.querySelector<HTMLElement>(`[data-piece="${from}"]`)?.getBoundingClientRect()
      const b = document.querySelector<HTMLElement>(`[data-piece="${to}"]`)?.getBoundingClientRect()
      if (!svg.current || !path.current || !dotA.current || !dotB.current) return
      // the line is drawn on the hero (not fixed to the window), so it scrolls away with it
      const origin = svg.current.getBoundingClientRect()
      if (!a || !b) {
        path.current.setAttribute('d', '')
        return
      }
      const at = (p: Point): Point => ({ x: p.x - origin.left, y: p.y - origin.top })
      const start = at(attach(a, fromEdge))
      const end = at(attach(b, toEdge))
      path.current.setAttribute('d', route(start, end, fromEdge, toEdge))
      dotA.current.setAttribute('cx', String(start.x))
      dotA.current.setAttribute('cy', String(start.y))
      dotB.current.setAttribute('cx', String(end.x))
      dotB.current.setAttribute('cy', String(end.y))
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [from, to, fromEdge, toEdge])

  return (
    <svg ref={svg} className='pointer-events-none absolute inset-0 h-full w-full overflow-visible' aria-hidden='true'>
      <path ref={path} fill='none' stroke={color} strokeWidth={3} strokeLinecap='round' style={{ filter: `drop-shadow(0 0 6px ${color}99)` }} />
      <circle ref={dotA} r={4} fill='#ffffff' stroke={color} strokeWidth={1.5} />
      <circle ref={dotB} r={4} fill='#ffffff' stroke={color} strokeWidth={1.5} />
    </svg>
  )
}
