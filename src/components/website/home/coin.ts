import { ART, BACK, FRONT } from './coinArt'

// A quarter as a solid 3D shape, seen through a grid of dots, the way ASCII art is made: the shape is turned, lit,
// and each cell of the grid keeps the nearest bit of surface it can see. No drawing here (money.ts). Copied from
// meldia-afford-idea, where the coin was first made.
// The coin's radius is 1. Goldie on the front, the Meldia Flow logo on the back.

// A US quarter's proportions: 1.75mm thick and 24.26mm across, so 0.072 from its middle to the top of the rim.
const RAISED = 0.027 // how far the rim and the picture stand up
const THICK = 0.072 - RAISED
const RIM = 0.9 // the raised edge starts here
const PICTURE = 0.86 // half the picture's width

const unpack = (packed: string) => {
  const bytes = atob(packed), out = new Float32Array(ART * ART)
  for (let i = 0; i < bytes.length; i++) { const v = bytes.charCodeAt(i); out[i * 2] = (v >> 4) / 15; out[i * 2 + 1] = (v & 15) / 15 }
  return out
}
// how dark the picture is at a spot, smoothly between its squares
function shadeOf(art: Float32Array, x: number, y: number) {
  const u = ((x / PICTURE + 1) / 2) * ART - 0.5, v = ((1 - y / PICTURE) / 2) * ART - 0.5
  const i = Math.floor(u), j = Math.floor(v)
  if (i < 0 || j < 0 || i >= ART - 1 || j >= ART - 1) return 0
  const a = u - i, b = v - j, k = j * ART + i
  return (art[k] * (1 - a) + art[k + 1] * a) * (1 - b) + (art[k + ART] * (1 - a) + art[k + ART + 1] * a) * b
}

// points on the surface: x, y, z, which way it faces, and how dark it is by itself (the picture is darker)
const STRIDE = 7
const shape: number[] = []
const STEP = 0.0125
;[unpack(FRONT), unpack(BACK)].forEach((art, back) => {
  const side = back ? -1 : 1
  const height = (x: number, y: number) => THICK + RAISED * Math.min(1, 1.4 * shadeOf(art, x, y)) + RAISED * Math.min(1, Math.max(0, (Math.hypot(x, y) - RIM) / 0.03))
  for (let x = -1; x <= 1; x += STEP) for (let y = -1; y <= 1; y += STEP) {
    if (x * x + y * y > 1) continue
    const h = height(x, y), e = 0.014
    const dx = (height(x + e, y) - height(x - e, y)) / (2 * e), dy = (height(x, y + e) - height(x, y - e)) / (2 * e)
    const l = Math.hypot(dx, dy, 1)
    shape.push(x * side, y, h * side, (-dx / l) * side, -dy / l, side / l, 0.6 * shadeOf(art, x, y))
  }
})
// the edge, with its little grooves
for (let k = 0; k < 440; k++) for (let j = 0; j <= 22; j++) {
  const a = (k / 440) * 2 * Math.PI
  shape.push(Math.cos(a), Math.sin(a), (THICK + RAISED) * ((2 * j) / 22 - 1), Math.cos(a), Math.sin(a), 0, Math.floor(k / 5) % 2 ? 0.3 : 0.02)
}

export type View = { turn: number; tip: number; light: number }

// For each cell: how dark it is, 0 (lit) to 1 (shade), or -1 where there's nothing. `size` is the coin's
// radius in cells.
export function see(cols: number, rows: number, size: number, { turn, tip, light }: View, out: Float32Array, depth: Float32Array) {
  out.fill(-1)
  depth.fill(-9)
  const ct = Math.cos(turn), st = Math.sin(turn), cp = Math.cos(tip), sp = Math.sin(tip)
  const lx = Math.sin(light) * 0.62, ly = 0.55, lz = 0.56
  for (let i = 0; i < shape.length; i += STRIDE) {
    const x = shape[i] * ct + shape[i + 2] * st, z0 = -shape[i] * st + shape[i + 2] * ct
    const y = shape[i + 1] * cp - z0 * sp, z = shape[i + 1] * sp + z0 * cp
    const near = 5.2 / (5.2 - z)
    const cx = Math.round((cols - 1) / 2 + x * near * size), cy = Math.round((rows - 1) / 2 - y * near * size)
    if (cx < 0 || cy < 0 || cx >= cols || cy >= rows) continue
    const c = cy * cols + cx
    if (z <= depth[c]) continue
    depth[c] = z
    const nx = shape[i + 3] * ct + shape[i + 5] * st, nz0 = -shape[i + 3] * st + shape[i + 5] * ct
    const ny = shape[i + 4] * cp - nz0 * sp, nz = shape[i + 4] * sp + nz0 * cp
    out[c] = Math.min(1, Math.max(0, 0.72 - 0.85 * (nx * lx + ny * ly + nz * lz) + shape[i + 6]))
  }
}
