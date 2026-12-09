'use client'

import FunnelDots, { funnelPath } from '@/components/app/income-card/FunnelDots'
import { EX, EZ, FUNNEL_BOX, FUNNEL_DEPTH, FUNNEL_HEIGHT, FUNNEL_WIDTH } from './funnelSize'

// The income card's funnel colours (the red-to-orange fill, the glowing outline, the white
// lights) on a tall cube, standing up on the board and turned to face one side of it. Its
// face is the filled, lit one; the other sides you can see (the top and the right) are
// see-through, shown only by their orange edges. Flat everywhere else.
// (2.5D: flat artwork placed on the page, no 3D engine.)

// The card's funnel is four steps that get lower and lower. Here all four are the same
// height, which makes it a plain rectangle, 70% of the width it's drawn in.
const SHARE = 0.7
const STEPS = [SHARE, SHARE, SHARE, SHARE]

// The card's funnel lies left to right, widest at the left. Standing it on its side (a
// quarter turn, so the left end is the bottom) is this transform of its 100 x 100 outline.
const STAND = 'matrix(0 -1 1 0 0 100)'
const { width, height, ox, oy } = FUNNEL_BOX

// The face's rectangle, in the face's own px (0,0 at its top left corner)
const RECT = { left: (FUNNEL_WIDTH * (1 - SHARE)) / 2, right: (FUNNEL_WIDTH * (1 + SHARE)) / 2, top: 0, bottom: FUNNEL_HEIGHT }
const EDGE = '#fb923c' // orange, for the see-through sides

// The fill is one red-to-orange gradient that runs up the face and carries on over the top,
// so the top picks up exactly where the face leaves off. `along` is how far up that path
// (0 = the face's bottom, 1 = the top's back edge).
const hex = (c: string) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16))
const mix = (a: string, b: string, t: number) => {
  const [r, g, bl] = hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t))
  return `rgb(${r} ${g} ${bl})`
}
const FILL = { start: '#dc2626', middle: '#ea580c', end: '#f97316' }
const colorAt = (along: number) => (along < 0.5 ? mix(FILL.start, FILL.middle, along * 2) : mix(FILL.middle, FILL.end, (along - 0.5) * 2))
const FACE_SHARE = FUNNEL_HEIGHT / (FUNNEL_HEIGHT + FUNNEL_DEPTH) // the face's share of that path

// A point on the face (face px) to where it lands on screen, with the face moved `back` into the depth.
const at = (back: number, x: number, y: number) => {
  const across = x - FUNNEL_WIDTH / 2
  return { x: ox + back * EZ.x + across * EX.x, y: oy + back * EZ.y + across * EX.y + (y - FUNNEL_HEIGHT) }
}
const corners = (back: number) => [at(back, RECT.left, RECT.top), at(back, RECT.right, RECT.top), at(back, RECT.right, RECT.bottom), at(back, RECT.left, RECT.bottom)]
const points = (ps: { x: number; y: number }[]) => ps.map(p => `${p.x},${p.y}`).join(' ')
const middle = (a: { x: number; y: number }, b: { x: number; y: number }) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 })

// The face, flat, to where it goes on screen: turned to follow the board's side (its bottom edge slants).
const place = `translate(${ox} ${oy}) matrix(${EX.x} ${EX.y} 0 1 0 0) translate(${-FUNNEL_WIDTH / 2} ${-FUNNEL_HEIGHT}) scale(${FUNNEL_WIDTH / 100} ${FUNNEL_HEIGHT / 100})`

export default function Funnel25D({ className = '' }: { className?: string }) {
  const outline = funnelPath(STEPS)
  const front = corners(0)
  const back = corners(FUNNEL_DEPTH)
  const topFrom = middle(front[0], front[1])
  const topTo = middle(back[0], back[1])

  return (
    <div className={`relative ${className}`} style={{ width, height }} aria-hidden='true'>
      {/* a fill the colour of the page (the --board-bg variable, white if it's not set) in the box's outline, so whatever
          stands behind it is hidden by it (its sides look see-through, but nothing behind shows its edges through them) */}
      <svg className='absolute inset-0 overflow-visible' width={width} height={height}>
        <polygon points={points([front[3], front[2], back[2], back[1], back[0], front[0]])} style={{ fill: 'var(--board-bg, #ffffff)' }} />
      </svg>

      {/* the top is filled with the face's red-to-orange carried on over the top, from its front edge to its back edge.
          The right side is see-through: only the edges you could see from here, in orange. The ones on the
          far side (the bottom, the left, and the back) are left out. */}
      <svg className='absolute inset-0 overflow-visible [filter:drop-shadow(0_0_3px_rgba(249,115,22,0.55))]' width={width} height={height}>
        <defs>
          <linearGradient id='funnel-top-fill' gradientUnits='userSpaceOnUse' x1={topFrom.x} y1={topFrom.y} x2={topTo.x} y2={topTo.y}>
            <stop offset='0%' stopColor={colorAt(FACE_SHARE)} />
            <stop offset='100%' stopColor={colorAt(1)} />
          </linearGradient>
        </defs>
        <polygon points={points([front[0], front[1], back[1], back[0]])} fill='url(#funnel-top-fill)' />
        <g fill='none' stroke={EDGE} strokeWidth={1.5} strokeLinejoin='round' strokeLinecap='round'>
          {/* the back's top edge and right edge */}
          <polyline points={points([back[0], back[1], back[2]])} />
          {/* the edges running back from the face's top left, top right and bottom right corners */}
          {[0, 1, 2].map(i => (
            <line key={i} x1={front[i].x} y1={front[i].y} x2={back[i].x} y2={back[i].y} />
          ))}
        </g>
      </svg>

      {/* the front: as on the card */}
      <svg
        className='absolute inset-0 overflow-visible [filter:drop-shadow(0_0_4px_rgba(251,146,60,0.9))_drop-shadow(0_0_12px_rgba(249,115,22,0.7))_drop-shadow(0_0_28px_rgba(239,68,68,0.45))]'
        width={width}
        height={height}
      >
        <defs>
          <linearGradient id='funnel-front-fill' x1='0' y1='0' x2='1' y2='0'>
            <stop offset='0%' stopColor={colorAt(0)} />
            <stop offset={`${(0.5 / FACE_SHARE) * 100}%`} stopColor={colorAt(0.5)} />
            <stop offset='100%' stopColor={colorAt(FACE_SHARE)} />
          </linearGradient>
          <linearGradient id='funnel-front-stroke' x1='0' y1='0' x2='1' y2='0'>
            <stop offset='0%' stopColor='#f87171' />
            <stop offset='50%' stopColor='#fb923c' />
            <stop offset='100%' stopColor='#fdba74' />
          </linearGradient>
        </defs>
        <g transform={`${place} ${STAND}`}>
          <path d={outline} fill='url(#funnel-front-fill)' stroke='url(#funnel-front-stroke)' strokeWidth={3} strokeLinejoin='round' vectorEffect='non-scaling-stroke' />
        </g>
      </svg>

      {/* the lights, drawn lying down as on the card, turned to stand with the funnel, then turned with its face */}
      <div
        className='absolute'
        style={{
          width: FUNNEL_WIDTH,
          height: FUNNEL_HEIGHT,
          left: ox - FUNNEL_WIDTH / 2,
          top: oy - FUNNEL_HEIGHT,
          transformOrigin: `${FUNNEL_WIDTH / 2}px ${FUNNEL_HEIGHT}px`,
          transform: `matrix(${EX.x}, ${EX.y}, 0, 1, 0, 0)`,
        }}
      >
        <div className='absolute' style={{ width: FUNNEL_HEIGHT, height: FUNNEL_WIDTH, left: (FUNNEL_WIDTH - FUNNEL_HEIGHT) / 2, top: (FUNNEL_HEIGHT - FUNNEL_WIDTH) / 2, transform: 'rotate(-90deg)' }}>
          <FunnelDots mode='wave' steps={STEPS} minVisiblePx={20} className='absolute inset-0 h-full w-full' />
        </div>
      </div>
    </div>
  )
}
