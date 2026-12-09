import { boxBox, CUBE, EZ, FLOOR_SIZE, FUNNEL_BOX, FUNNEL_DEPTH, KX, KY, ORB_RADIUS, REACH, SMALL_CUBE } from './funnelSize'

// Where everything sits in the picture of the board (a diamond lying on the page, seen from
// above at an angle), in px. Plain numbers, no 'use client', so the board and the pieces on it
// share them.

export const mid = FLOOR_SIZE / 2
export type Spot = { u: number; v: number } // a piece's middle on the floor: u across, v back from the front corner

export const TALL: Spot = { u: mid, v: mid + 190 } // toward the top of the board
export const SLAB: Spot = { u: mid, v: mid } // the middle
export const SAVINGS: Spot = { u: mid - 215, v: mid + 40 } // the savings orb: on the left, level with the middle
// three small cubes close together in a row on the right, along the board's lower right side
// (each 56 from the next along that side: the cubes are 44 deep, so there's a 12 gap)
export const SMALL: Spot[] = [
  { u: mid + 200, v: mid - 90 },
  { u: mid + 240, v: mid - 50 },
  { u: mid + 280, v: mid - 10 },
]

// A few more boxes scattered about, of all sorts: skinny and tall, short and wide, flat, and some
// plain cubes. (width across the face, depth back, height, all in the same units as the others.)
// They have no glow: the front and top are one solid colour (some white, the rest in colours from the
// app: green is income, blue savings, orange the funnel), and the side you can see through shows
// only its edges, as on the other pieces.
const WHITE = '#f3f4f6'
const GREEN = '#22c55e'
const BLUE = '#3b82f6'
const ORANGE = '#f97316'
export const SCATTER: { spot: Spot; width: number; depth: number; height: number; color: string }[] = [
  { spot: { u: mid + 125, v: mid + 115 }, width: 22, depth: 22, height: 120, color: WHITE }, // skinny and tall
  { spot: { u: mid - 95, v: mid - 150 }, width: 80, depth: 40, height: 20, color: GREEN }, // short and wide
  { spot: { u: mid - 135, v: mid + 175 }, width: 36, depth: 36, height: 36, color: WHITE }, // a small cube
  { spot: { u: mid + 175, v: mid + 25 }, width: 20, depth: 90, height: 36, color: BLUE }, // long and skinny
  { spot: { u: mid - 30, v: mid - 195 }, width: 54, depth: 54, height: 54, color: ORANGE }, // a cube
  { spot: { u: mid + 70, v: mid - 165 }, width: 100, depth: 14, height: 10, color: WHITE }, // a thin plate
  { spot: { u: mid - 175, v: mid - 105 }, width: 16, depth: 16, height: 90, color: GREEN }, // skinny and tall
]
export const scatterBoxes = SCATTER.map(p => boxBox(p.width, p.depth, p.height))

export const tallBox = FUNNEL_BOX
export const slabBox = boxBox(CUBE.width, CUBE.depth, CUBE.height)
export const smallBox = boxBox(SMALL_CUBE.width, SMALL_CUBE.depth, SMALL_CUBE.height)

// the floor's front edge, from the top of the picture: the board, and each piece, must fit above it
export const FRONT_Y =
  Math.max(
    REACH,
    tallBox.oy + KY * TALL.v + (FUNNEL_DEPTH / 2) * EZ.y,
    slabBox.oy + KY * SLAB.v + (CUBE.depth / 2) * EZ.y,
    KY * SAVINGS.v + ORB_RADIUS * 2 + 28, // the orb and its label above the spot it rests on
    ...SCATTER.map((p, i) => scatterBoxes[i].oy + KY * p.spot.v + (p.depth / 2) * EZ.y),
    ...SMALL.map(s => smallBox.oy + KY * s.v + (SMALL_CUBE.depth / 2) * EZ.y),
  ) + 24
export const WIDTH = FLOOR_SIZE * (1 + KX)
export const HEIGHT = FRONT_Y + 12

// Where a piece's top left goes in the picture, with its middle at `spot`: its front-bottom-middle
// is half its depth in front of that. The further back a piece is, the lower its z, so nearer ones cover it.
export const placeAt = (spot: Spot, depth: number, box: { ox: number; oy: number }) => ({
  left: spot.u + KX * spot.v - (depth / 2) * EZ.x - box.ox,
  top: FRONT_Y - KY * spot.v - (depth / 2) * EZ.y - box.oy,
  zIndex: Math.round(FLOOR_SIZE * 2 - spot.v),
})
