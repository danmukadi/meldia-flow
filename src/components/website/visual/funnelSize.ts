// How the funnel and the board it stands on are laid out, in px. In its own file, with no
// 'use client' at the top, so both the funnel (a client component) and the board (a server
// component) can read the numbers.
//
// The picture looks down on a board that's a diamond (a square turned a quarter of the way
// round). Everything stands on it with its flat face toward one of the board's sides (the
// lower left one), so the pieces are turned the same way as the board.

export const SIDE = 560 // the board's sides, on the floor
export const REACH = 410 // how far back the whole diamond goes up the screen
export const FLOOR_SIZE = SIDE * Math.SQRT2 // the square floor the diamond lies in

// The floor's depth turns into screen distance: up (KY), and across a little (KX).
export const KY = REACH / FLOOR_SIZE
export const KX = KY * 0.5

// Where the floor's two directions along the board's sides go on screen, per floor unit:
//   EX: along the lower left side, from the left corner toward you (to the right and down): across a piece's face
//   EZ: along the lower right side, going back (to the right and up): into a piece's depth
export const EX = { x: (1 - KX) / Math.SQRT2, y: KY / Math.SQRT2 }
export const EZ = { x: (1 + KX) / Math.SQRT2, y: -KY / Math.SQRT2 }

export const FUNNEL_WIDTH = 100 // across its face (the card's height)
export const FUNNEL_HEIGHT = 176 // and how tall (the card's length), a little shortened by the angle we look from
export const FUNNEL_DEPTH = 70 // how far back it goes: as deep as it is wide, so it's a tall cube

// The space a box standing on the board needs (width across its face, depth going back,
// and height), and where its front-bottom-middle sits in it.
const PAD = 8
export function boxBox(width: number, depth: number, height: number) {
  const corners: [number, number][] = []
  for (const t of [0, depth]) {
    for (const across of [-width / 2, width / 2]) {
      for (const up of [0, height]) {
        corners.push([across * EX.x + t * EZ.x, across * EX.y - up + t * EZ.y])
      }
    }
  }
  const minX = Math.min(...corners.map(c => c[0]))
  const maxX = Math.max(...corners.map(c => c[0]))
  const minY = Math.min(...corners.map(c => c[1]))
  const maxY = Math.max(...corners.map(c => c[1]))
  return { width: maxX - minX + PAD * 2, height: maxY - minY + PAD * 2, ox: PAD - minX, oy: PAD - minY }
}

export const FUNNEL_BOX = boxBox(FUNNEL_WIDTH, FUNNEL_DEPTH, FUNNEL_HEIGHT)

// The gold slab in the middle of the board: its height is 64, and it's wide across its face
export const CUBE = { width: 190, depth: 110, height: 64 }

// The three small cubes on the right of the board
export const SMALL_CUBE = { width: 44, depth: 44, height: 44 }

// The savings orb on the left of the board: a ball, this far across (px)
export const ORB_RADIUS = 52
