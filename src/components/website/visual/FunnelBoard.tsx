import Funnel25D from './Funnel25D'
import GlowCube from './GlowCube'
import Orb from './Orb'
import { CUBE, FLOOR_SIZE, FUNNEL_DEPTH, KX, KY, SIDE, SMALL_CUBE } from './funnelSize'
import type { Spot } from './boardLayout'
import { FRONT_Y, HEIGHT, SAVINGS, SCATTER, SLAB, SMALL, TALL, WIDTH, mid, placeAt, scatterBoxes, slabBox, smallBox, tallBox } from './boardLayout'

// The pieces standing on a board, drawn as a plain outline with rounded corners (`line` is its
// colour: gray-100 by default, for a white page). We look down on it from a corner: the board lies
// down, turned a quarter of the way round so it reads as a diamond. The tall cube stands at the top
// (the far end), the wide gold slab in the middle, a blue savings orb on the left, three small red
// cubes on the right, and a few more boxes scattered about (white, and in the app's colours), all
// facing one of its sides, with links between the main pieces. The board has no thickness. The
// numbers are in funnelSize.ts.

const CORNER = 26 // rounded corners (on the board's own floor, so they slant with it)

// A flat drawing on the floor is laid on with this: across stays across, back goes up and a little right.
const FLOOR = `matrix(1 0 ${KX} ${-KY} 0 0)`

// The links between the main pieces, lying on the floor under them (the scattered boxes aren't
// linked). They follow the app: the system (the gold slab) links to the income (the tall tower),
// which links to each expense (the red cubes) and to savings (the blue orb).
const GOLD = '#facc15'
const RED = '#ef4444'
const BLUE = '#3b82f6'
const LINKS: { from: Spot; to: Spot; color: string }[] = [
  { from: SLAB, to: TALL, color: GOLD },
  ...SMALL.map(to => ({ from: TALL, to, color: RED })),
  { from: TALL, to: SAVINGS, color: BLUE },
]

// A link's curve on the floor: it leaves each end along the longer way between the two (across or
// back), the same smooth cable shape as the app's links.
function link(a: Spot, b: Spot) {
  const du = b.u - a.u
  const dv = b.v - a.v
  const pull = Math.max(60, Math.max(Math.abs(du), Math.abs(dv)) * 0.5)
  const along = Math.abs(du) >= Math.abs(dv) ? { u: Math.sign(du) * pull, v: 0 } : { u: 0, v: Math.sign(dv) * pull }
  return `M ${a.u} ${a.v} C ${a.u + along.u} ${a.v + along.v}, ${b.u - along.u} ${b.v - along.v}, ${b.u} ${b.v}`
}

export default function FunnelBoard({ className = '', line = '#f3f4f6' }: { className?: string; line?: string }) {
  return (
    <div className={`relative ${className}`} style={{ width: WIDTH, height: HEIGHT }} aria-hidden='true'>
      <svg className='absolute inset-0' width={WIDTH} height={HEIGHT}>
        <g transform={`translate(0 ${FRONT_Y})`}>
          <g transform={FLOOR}>
            <g transform={`rotate(45 ${mid} ${mid})`}>
              <rect x={mid - SIDE / 2} y={mid - SIDE / 2} width={SIDE} height={SIDE} rx={CORNER} fill='none' stroke={line} strokeWidth={1.5} vectorEffect='non-scaling-stroke' />
            </g>
            {/* the links, lying on the board, with a glow */}
            {LINKS.map((l, i) => (
              <path key={i} d={link(l.from, l.to)} fill='none' stroke={l.color} strokeWidth={3} strokeLinecap='round' vectorEffect='non-scaling-stroke' style={{ filter: `drop-shadow(0 0 5px ${l.color}99)` }} />
            ))}
          </g>
        </g>
      </svg>

      <div className='absolute' style={placeAt(TALL, FUNNEL_DEPTH, tallBox)}>
        <Funnel25D />
      </div>

      <div className='absolute' style={placeAt(SLAB, CUBE.depth, slabBox)}>
        <GlowCube width={CUBE.width} depth={CUBE.depth} height={CUBE.height} color='#facc15' glow='250, 204, 21' label='SYS_CORE' />
      </div>

      {/* a few more boxes scattered about: solid ones with no glow, some white, some in the app's colours */}
      {SCATTER.map((p, i) => (
        <div key={i} className='absolute' style={placeAt(p.spot, p.depth, scatterBoxes[i])}>
          <GlowCube width={p.width} depth={p.depth} height={p.height} color={p.color} glow='0, 0, 0' solid />
        </div>
      ))}

      {/* savings: a blue orb sunk into the left of the board */}
      <div className='absolute' style={{ left: SAVINGS.u + KX * SAVINGS.v, top: FRONT_Y - KY * SAVINGS.v, zIndex: Math.round(FLOOR_SIZE * 2 - SAVINGS.v) }}>
        <Orb />
      </div>

      {/* three small cubes, tops glowing red and pulsing one after another */}
      {SMALL.map((spot, i) => (
        <div key={i} className='absolute' style={placeAt(spot, SMALL_CUBE.depth, smallBox)}>
          <GlowCube width={SMALL_CUBE.width} depth={SMALL_CUBE.depth} height={SMALL_CUBE.height} color='#ef4444' glow='239, 68, 68' pulse delay={i * 0.35} />
        </div>
      ))}
    </div>
  )
}
