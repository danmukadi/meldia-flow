import { KX, KY, ORB_RADIUS } from './funnelSize'

// A glowing blue ball (the savings orb, like the app's connector orb) sunk part of the way into
// the board: a ball with a highlight, cut off where it goes into the floor (a bright rim shows the
// cut) and a soft blue glow on the floor under it. It's drawn from the spot it's sunk into (0,0 is
// that point on the floor).

const BLUE = '#3b82f6'
const R = ORB_RADIUS
const GLOW = R * 2.1 // how far the glow on the floor spreads, in floor units
// a circle on the floor, seen from above at a slant: this squashes it into an ellipse
const FLOOR = `matrix(1 0 ${KX} ${-KY} 0 0)`

// How far it's sunk: the ball's middle is this high above the floor (0 would be half in, half out).
// Its lower part is hidden by the board, and where it meets the floor is a circle this wide.
const MIDDLE = R * 0.3
const CUT = Math.sqrt(R * R - MIDDLE * MIDDLE)
// the near (lower on screen) half of that circle, seen at the slant, as points from its right end to its left end
const arc = Array.from({ length: 25 }, (_, i) => {
  const angle = -(i / 24) * Math.PI
  return { x: CUT * (Math.cos(angle) + KX * Math.sin(angle)), y: -CUT * KY * Math.sin(angle) }
})
const arcPoints = arc.map(p => `L ${p.x} ${p.y}`).join(' ')
// what's left of the ball once the board has hidden the part below the floor: everything above the near edge of that circle
const ABOVE_FLOOR = `M ${-4 * R} ${-4 * R} L ${4 * R} ${-4 * R} L ${4 * R} 0 ${arcPoints} L ${-4 * R} 0 Z`

export default function Orb({ label, className = '' }: { label?: string; className?: string }) {
  return (
    <svg className={`overflow-visible ${className}`} width={1} height={1} aria-hidden='true'>
      <defs>
        <radialGradient id='orb-ball' cx='35%' cy='30%' r='70%'>
          <stop offset='0%' stopColor='#bfdbfe' />
          <stop offset='45%' stopColor='#3b82f6' />
          <stop offset='100%' stopColor='#1d4ed8' />
        </radialGradient>
        <clipPath id='orb-above-floor'>
          <path d={ABOVE_FLOOR} />
        </clipPath>
        <radialGradient id='orb-floor-glow'>
          <stop offset='0%' stopColor='rgba(59,130,246,0.55)' />
          <stop offset='100%' stopColor='rgba(59,130,246,0)' />
        </radialGradient>
      </defs>

      {/* the glow on the floor */}
      <g transform={FLOOR}>
        <circle r={GLOW} fill='url(#orb-floor-glow)' />
      </g>

      {/* the ball, glowing, with the part below the floor cut off */}
      <g clipPath='url(#orb-above-floor)'>
        <circle cx={0} cy={-MIDDLE} r={R} fill='url(#orb-ball)' style={{ filter: 'drop-shadow(0 0 8px rgba(59,130,246,0.9)) drop-shadow(0 0 22px rgba(59,130,246,0.5))' }} />
      </g>
      {/* the rim where it goes into the board */}
      <path d={`M ${arc[0].x} ${arc[0].y} ${arcPoints}`} fill='none' stroke='#93c5fd' strokeWidth={1.5} strokeLinecap='round' opacity={0.95} />

      {label && (
        <text x={0} y={-MIDDLE - R - 14} textAnchor='middle' className='font-jetbrains-mono' fontSize={11} letterSpacing={1.5} fill={BLUE}>
          {label}
        </text>
      )}
    </svg>
  )
}
