// A banknote (our own design) that folds into a paper plane, seen through a grid of dots. The folds are
// real ones, made on the flat sheet in order. No drawing here (DotPlane.tsx).
//
// On the sheet: x runs to the nose, y across, z out of the paper. The note is LONG x 1.

export const LONG = 2.35
const KEEL = 0.1 // how deep the body is
const DART = 0.5 / LONG // the second crease runs from the nose to the back corner
const NX = 236, NY = 100

// The pieces the note is torn into, each as wide as its share of a $3,800 month (dummy numbers)
export const PIECES = [{ name: 'Rent', amount: 1400 }, { name: 'Food', amount: 620 }, { name: 'Car', amount: 480 }, { name: 'Fun', amount: 300 }, { name: 'Left over', amount: 1000 }]
export const GAP = 0.12 // between pieces, on the sheet's scale
const cuts = [0]
PIECES.forEach((p, i) => cuts.push(cuts[i] + (LONG * p.amount) / 3800))
// how far each tear wanders from a straight line, at a height y: long bends with smaller and smaller teeth
const rough = (n: number) => { const v = Math.sin(n * 127.1) * 43758.5453; return (v - Math.floor(v)) * 2 - 1 }
const teeth = (v: number, i: number) => { const a = Math.floor(v), f = v - a; return rough(a + i * 57) * (1 - f) + rough(a + 1 + i * 57) * f }
const tear = (i: number, y: number) => 0.062 * teeth((y + 1) * 4.5, i) + 0.034 * teeth((y + 1) * 13, i + 9) + 0.016 * teeth((y + 1) * 34, i + 18)
const lineAt = (i: number, y: number) => cuts[i] + (i > 0 && i < PIECES.length ? tear(i, y) : 0)
const pieceAt = (x: number, y: number) => { let i = 0; while (i < PIECES.length - 1 && x >= lineAt(i + 1, y)) i++; return i }
// once apart, each piece sits a little crooked
const ASKEW = [-0.028, 0.045, -0.05, 0.075, -0.022], DROP = [0.015, -0.045, 0.04, -0.03, 0.025]
const centers = PIECES.map((_, i) => (cuts[i] + cuts[i + 1]) / 2 - LONG / 2)
// the middle of each piece once it's apart, from the note's middle
export const middles = PIECES.map((_, i) => (cuts[i] + cuts[i + 1]) / 2 - LONG / 2 + (i - 2) * GAP)

const clamp = (v: number) => Math.min(1, Math.max(0, v))
export const ease = (v: number) => { const t = clamp(v); return t < 0.5 ? 4 * t * t * t : 1 - 4 * (1 - t) ** 3 }

// what's printed: a frame, a round window with a dollar sign, and a small mark in each corner
const S: [number, number][] = []
for (let i = 0; i <= 40; i++) { const a = ((20 + (250 * i) / 40) * Math.PI) / 180; S.push([0.115 * Math.cos(a), 0.085 + 0.085 * Math.sin(a)]) }
for (let i = 1; i <= 40; i++) { const a = ((90 - (250 * i) / 40) * Math.PI) / 180; S.push([0.115 * Math.cos(a), -0.085 + 0.085 * Math.sin(a)]) }
function print(x: number, y: number) {
  const u = Math.abs(x - LONG / 2), v = Math.abs(y)
  const edge = Math.min(LONG / 2 - u, 0.5 - v)
  if (edge > 0.05 && edge < 0.085) return 1
  const r = Math.hypot(u, y)
  if (r > 0.29 && r < 0.325) return 1
  if (r < 0.29) {
    let d = 9
    for (const [a, b] of S) d = Math.min(d, Math.hypot(x - LONG / 2 - a, y - b))
    return d < 0.036 || (u < 0.016 && v < 0.23) ? 1 : 0
  }
  if (Math.hypot(u - (LONG / 2 - 0.2), v - 0.3) < 0.065) return 1
  return edge > 0.085 && u > 0.42 && u < 0.86 && v < 0.2 && Math.round(v * 40) % 4 === 0 ? 0.55 : 0
}

const sheet: { x: number; y: number; ink: number; piece: number; torn: number }[] = []
for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
  const x = (LONG * (i + 0.5)) / NX, y = (j + 0.5) / NY - 0.5
  const piece = pieceAt(x, y)
  const near = Math.min(piece > 0 ? x - lineAt(piece, y) : 9, piece < PIECES.length - 1 ? lineAt(piece + 1, y) - x : 9)
  // a thin dark rim, then the paper's pale inside, wider in some places than others
  const torn = near < 0.013 ? 0.34 : near < 0.036 + 0.02 * rough(j * 3 + piece) ? -0.42 : 0
  sheet.push({ x, y, ink: print(x, y), piece, torn })
}

// Turn a spot by `a` about the crease from the nose at slope `m`, if it's on the outer side of it.
function fold(p: number[], side: number, m: number, a: number, cos: number, sin: number, lift: number) {
  const l = Math.sqrt(1 + m * m), off = (p[1] * side - m * (LONG - p[0])) / l // distance past the crease
  if (off <= 0 || a <= 0) return
  const move = off * (1 - cos) // the crease's outward direction is (m, 1) / l
  p[0] -= (m / l) * move
  p[1] -= (side / l) * move
  p[2] += off * sin + lift * (a / Math.PI)
}

export type Pose = {
  corners: number; sides: number; body: number // each fold, 0 to 1
  cut: number // the pieces slide apart, 0 to 1
  lie: number // 0 facing us, 1 in flight
  heading: number // the way it's flying, on screen
  tilt: number; yaw: number // how we see it once it's flying: from how far above, and how far round
  cx: number; cy: number; unit: number // in cells
}

const at = new Float32Array(NX * NY * 3)
const folded = new Float32Array(NX * NY * 3) // the sheet as folded so far; only worked out when a fold moves
const tone = new Float32Array(NX * NY) // in flight: one wing darker than the other, and the creases drawn
let foldedAs = ''

function shape(o: Pose) {
  const as = `${o.corners} ${o.sides} ${o.body}`
  if (as === foldedAs) return
  foldedAs = as
  const a = o.corners * Math.PI, b = o.sides * Math.PI, wall = o.body * 1.4, wing = o.body * 0.3
  const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cw = Math.cos(wall), sw = Math.sin(wall), cg = Math.cos(wing), sg = Math.sin(wing)
  const p = [0, 0, 0]
  for (let i = 0; i < sheet.length; i++) {
    const side = sheet[i].y < 0 ? -1 : 1
    p[0] = sheet[i].x; p[1] = sheet[i].y; p[2] = 0
    fold(p, side, 1, a, ca, sa, 0.012)
    fold(p, side, DART, b, cb, sb, 0.016)
    // the body: the middle drops into a keel, and the wings stay out and lift a little
    const v = Math.max(0, p[1] * side), z = p[2]
    const rim = DART * (LONG - p[0]) - v
    tone[i] = (p[0] < 0.03 || rim < 0.022 || Math.abs(v - KEEL) < 0.014 ? 0.75 : 0) + (v < KEEL ? 0.45 : side < 0 ? 0.42 : 0.16)
    if (v <= KEEL) { p[1] = side * v * cw; p[2] = (v - KEEL) * sw + z * cw }
    else { p[1] = side * (KEEL * cw + (v - KEEL) * cg); p[2] = (v - KEEL) * sg + z }
    folded[i * 3] = p[0] - LONG / 2; folded[i * 3 + 1] = p[1]; folded[i * 3 + 2] = p[2]
  }
}

// For each cell: how dark it is, 0 to 1, or -1 where there's nothing.
export function see(cols: number, rows: number, o: Pose, out: Float32Array, depth: Float32Array) {
  out.fill(-1)
  depth.fill(-9)
  shape(o)
  const ct = Math.cos(o.tilt * o.lie), st = Math.sin(o.tilt * o.lie)
  const cy = Math.cos(o.yaw * o.lie), sy = Math.sin(o.yaw * o.lie), ch = Math.cos(o.heading), sh = Math.sin(o.heading)
  const inked = 1 - 0.85 * o.lie // the printing steps back, so the shape reads
  const deep = 0.75 + 0.35 * o.lie
  // it turns round, then we look down on it
  for (let e = 0; e < at.length; e += 3) {
    let x = folded[e], y = folded[e + 1]
    const z = folded[e + 2]
    if (o.cut > 0) {
      const i = sheet[e / 3].piece, turn = ASKEW[i] * o.cut, dx = x - centers[i], y0 = y
      x = centers[i] + dx - y0 * turn + o.cut * (i - 2) * GAP
      y = y0 + dx * turn + DROP[i] * o.cut
    }
    const a = x * cy - y * sy, b = x * sy + y * cy
    const up = b * ct + z * st
    at[e] = a * ch - up * sh
    at[e + 1] = a * sh + up * ch
    at[e + 2] = z * ct - b * st
  }
  for (let j = 0; j < NY - 1; j++) for (let i = 0; i < NX - 1; i++) {
    const k = j * NX + i, e = k * 3, f = e + 3, g = e + NX * 3
    const ux = at[f] - at[e], uy = at[f + 1] - at[e + 1], uz = at[f + 2] - at[e + 2]
    const vx = at[g] - at[e], vy = at[g + 1] - at[e + 1], vz = at[g + 2] - at[e + 2]
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx
    const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1
    const front = nz > 0
    if (!front) { nx = -nx; ny = -ny; nz = -nz }
    const z = at[e + 2], s = (5 / (5 - z)) * o.unit
    const col = Math.round(o.cx + at[e] * s), row = Math.round(o.cy - at[e + 1] * s)
    if (col < 0 || row < 0 || col >= cols || row >= rows) continue
    const c = row * cols + col
    if (z <= depth[c]) continue
    depth[c] = z
    const light = (nx * -0.35 + ny * 0.72 + nz * 0.6) / l
    out[c] = clamp(0.8 + 0.12 * o.lie - deep * light + (front ? 0.6 : 0.16) * inked * (sheet[k].torn < 0 ? 1 - o.cut : 1) * sheet[k].ink + o.lie * tone[k] + sheet[k].torn * o.cut)
  }
}

// pale green in the light, deep green in the shade
export function dot(shade: number, cell: number): { r: number; color: string } {
  const mix = (a: number, b: number) => Math.round(a + (b - a) * Math.min(1, shade * 1.15))
  return { r: cell * (0.2 + 0.28 * shade), color: `rgb(${mix(112, 6)},${mix(172, 62)},${mix(140, 46)})` }
}

// The empty space it has: the panel's width, and from the bottom of the title to the top of the text (Room, in px).
// Everything is placed and sized from that, so it fits whatever the screen.
export type Room = { w: number; top: number; bottom: number }
export function fitted({ w, top, bottom }: Room) {
  const g = Math.max(90, bottom - top)
  const small = w <= 960
  const long = small ? Math.min(g * 0.85, w * 0.42, 240) : Math.min(g * 1.25, 340) // the note's length; the plane it makes is about half as tall
  return { g, small, long, middle: top + g / 2, opened: Math.min(w * 0.92, (g - 44) * 2.7, 640) }
}

// The flight: from where it's folded to where it comes to rest. s runs from 0 to 1. Once round a loop on the way; on a
// small screen, where a loop has no room, it leaves by the right edge and swoops back in, low, from the left.
type Spot = [x: number, y: number]
const curve = (t: number, a: Spot, b: Spot, c: Spot, d: Spot) => {
  const u = 1 - t, mix = (i: 0 | 1) => u * u * u * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t * t * t * d[i]
  return { x: mix(0), y: mix(1) }
}
const AWAY = 0.42 // how far into the flight it's off the edge
export function flight(s: number, room: Room) {
  const { w, top } = room, { g, small, long, middle } = fitted(room)
  if (small) {
    const from = long * 0.5 + w * 0.06, off = long * 0.6
    return s < AWAY
      ? curve(s / AWAY, [from, middle], [from + w * 0.25, middle + long * 0.35], [w * 0.78, middle - long * 0.05], [w + off, top + g * 0.12])
      : curve((s - AWAY) / (1 - AWAY), [-off, top + g * 0.72], [w * 0.14, top + g * 0.98], [w * 0.38, middle + long * 0.14], [w * 0.63, middle - long * 0.08])
  }
  const ax = w * 0.27, ay = top + g * 0.7, bx = w * 0.65, by = top + g * 0.46
  const r = Math.min(g * 0.23, w * 0.1)
  const turn = 2 * Math.PI * clamp((s - 0.3) / 0.42)
  const k = s * s * (3 - 2 * s) * 0.35 + s * 0.65
  return { x: ax + (bx - ax) * k + r * Math.sin(turn), y: ay + (by - ay) * k - r * (1 - Math.cos(turn)) + g * 0.08 * Math.sin(Math.PI * s) }
}

// The plane's resting view, and how far its nose already points up the screen in it, so it can be aimed along its path.
export const TILT = 0.85, YAW = 0.8
export const nose = (tilt: number, yaw: number) => Math.atan2(Math.sin(yaw) * Math.cos(tilt), Math.cos(yaw))
