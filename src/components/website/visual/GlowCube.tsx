'use client'

import { boxBox, EX, EZ } from './funnelSize'

// A box with a glow, standing on the board like the tall one: its top is the main side (no
// fill, just a glow), and its other sides are see-through, shown only by their edges (the
// ones on the far side are left out). 2.5D: flat artwork placed on the page, no 3D engine.
//
//   color / glow: the edge colour (a hex) and the glow's colour (as "r, g, b")
//   label:        small text laid on the front face's top left corner
//   strength:     how strong the glow is (1 is full, less is quieter)
//   solid:        no glow: the front face and the top are filled with the plain colour instead,
//                 and the side you can see through still shows only its edges
//   pulse:        the glow on top swells and fades; `delay` (s) staggers several of them

export default function GlowCube({ width: W, depth: D, height: H, color, glow, label, strength = 1, solid = false, pulse = false, delay = 0, className = '' }: {
  width: number
  depth: number
  height: number
  color: string
  glow: string
  label?: string
  strength?: number
  solid?: boolean
  pulse?: boolean
  delay?: number
  className?: string
}) {
  const { width, height, ox, oy } = boxBox(W, D, H)

  // A point on the box, to where it lands on screen: `back` into the depth, `across` its face
  // (from its middle), `up` from the bottom.
  const at = (back: number, across: number, up: number) => ({
    x: ox + back * EZ.x + across * EX.x,
    y: oy + back * EZ.y + across * EX.y - up,
  })
  const points = (ps: { x: number; y: number }[]) => ps.map(p => `${p.x},${p.y}`).join(' ')

  const frontBottomLeft = at(0, -W / 2, 0)
  const frontBottomRight = at(0, W / 2, 0)
  const frontTopLeft = at(0, -W / 2, H)
  const frontTopRight = at(0, W / 2, H)
  const backTopLeft = at(D, -W / 2, H)
  const backTopRight = at(D, W / 2, H)
  const backBottomRight = at(D, W / 2, 0)

  // the front face's own flat px space (0,0 at its top left corner), turned to follow the board's side
  const faceLabel = `translate(${ox} ${oy}) matrix(${EX.x} ${EX.y} 0 1 0 0) translate(${-W / 2} ${-H})`

  // the glow on the top: strongest in the middle, fading out toward the edges
  const topMiddle = { x: (frontTopLeft.x + backTopRight.x) / 2, y: (frontTopLeft.y + backTopRight.y) / 2 }
  const topPoints = points([frontTopLeft, frontTopRight, backTopRight, backTopLeft])
  const gradientId = `glow-${glow.replace(/\D+/g, '-')}-${W}-${D}`

  return (
    <div className={`relative ${className}`} style={{ width, height }} aria-hidden='true'>
      {/* a fill the colour of the page (the --board-bg variable, white if it's not set) in the cube's outline, so whatever
          stands behind it is hidden by it (its sides look see-through, but nothing behind shows its edges through them) */}
      <svg className='absolute inset-0 overflow-visible' width={width} height={height}>
        <polygon points={points([frontBottomLeft, frontBottomRight, backBottomRight, backTopRight, backTopLeft, frontTopLeft])} style={{ fill: 'var(--board-bg, #ffffff)' }} />
      </svg>

      {/* the see-through sides: only the edges you could see from here (the far ones are left out) */}
      <svg className='absolute inset-0 overflow-visible' style={solid ? undefined : { filter: `drop-shadow(0 0 3px rgba(${glow}, ${0.6 * strength}))` }} width={width} height={height}>
        <g fill='none' stroke={color} strokeWidth={1.5} strokeLinejoin='round' strokeLinecap='round'>
          <polygon points={points([frontBottomLeft, frontBottomRight, frontTopRight, frontTopLeft])} fill={solid ? color : 'none'} />
          <polyline points={points([backTopLeft, backTopRight, backBottomRight])} />
          <line x1={frontTopLeft.x} y1={frontTopLeft.y} x2={backTopLeft.x} y2={backTopLeft.y} />
          <line x1={frontTopRight.x} y1={frontTopRight.y} x2={backTopRight.x} y2={backTopRight.y} />
          <line x1={frontBottomRight.x} y1={frontBottomRight.y} x2={backBottomRight.x} y2={backBottomRight.y} />
        </g>
        {label && (
          <g transform={faceLabel}>
            <text x={12} y={15} textAnchor='start' dominantBaseline='central' className='font-jetbrains-mono' fontSize={11} letterSpacing={1.5} fill={color}>
              {label}
            </text>
          </g>
        )}
      </svg>

      {/* the top: the main side, just a glow (it pulses, if asked) */}
      <svg
        className={`absolute inset-0 overflow-visible ${pulse ? 'animate-pulse motion-reduce:animate-none' : ''}`}
        style={{
          filter: solid ? undefined : `drop-shadow(0 0 5px rgba(${glow}, ${0.8 * strength})) drop-shadow(0 0 16px rgba(${glow}, ${0.5 * strength}))`,
          ...(pulse ? { animationDuration: '1.8s', animationDelay: `${delay}s` } : {}),
        }}
        width={width}
        height={height}
      >
        <defs>
          <radialGradient id={gradientId} gradientUnits='userSpaceOnUse' cx={topMiddle.x} cy={topMiddle.y} r={Math.max(W, D) * 0.75}>
            <stop offset='0%' stopColor={`rgba(${glow}, ${0.65 * strength})`} />
            <stop offset='100%' stopColor={`rgba(${glow}, 0)`} />
          </radialGradient>
        </defs>
        <polygon points={topPoints} fill={solid ? color : 'none'} stroke={color} strokeWidth={1.5} strokeLinejoin='round' />
        {!solid && <polygon points={topPoints} fill={`url(#${gradientId})`} />}
      </svg>
    </div>
  )
}
