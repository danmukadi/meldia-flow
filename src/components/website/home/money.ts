import { see as seeCoin } from './coin'
import { LONG, nose, see as seePlane, TILT, YAW } from './plane'

// The footer's picture: the hero's paper plane, hovering at the end of its trail, with a gold coin in front of it, seen
// through one grid of dots. It's on a dark ground, so the light is what's drawn: the brighter the spot, the bigger the
// dot. No canvas here (FooterMoney.tsx).

export const COIN = { x: 0.77, y: 0.63, r: 0.155 } // its middle, across and down the picture, and its radius against the width
export const LEVELS = 8 // shades of each
const mix = (a: number[], b: number[], k: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(',')})`
const steps = Array.from({ length: LEVELS }, (_, i) => i / (LEVELS - 1))
export const COLORS = [...steps.map(k => mix([52, 146, 110], [226, 246, 233], k)), ...steps.map(k => mix([168, 128, 30], [255, 226, 128], k))] // the plane's, then the coin's

export type Dots = { x: number; y: number; r: number }[][] // by colour
export type Picture = { cols: number; rows: number; cell: number; plane: Float32Array; coin: Float32Array; depth: Float32Array; n: number }

export function picture(w: number, h: number): Picture {
  const cell = Math.max(2.2, w / 210), cols = Math.floor(w / cell), rows = Math.floor(h / cell)
  const n = Math.ceil((COIN.r * w * 2.5) / cell) // the coin gets a square of its own
  return { cols, rows, cell, n, plane: new Float32Array(cols * rows), coin: new Float32Array(n * n), depth: new Float32Array(Math.max(cols * rows, n * n)) }
}

export function money(p: Picture, t: number, turn: number): Dots {
  const { cols, rows, cell, n, plane, coin, depth } = p
  const cx = cols * 0.5, cy = rows * (0.36 + 0.014 * Math.sin(t * 1.3))
  seePlane(cols, rows, {
    corners: 1, sides: 1, body: 1, cut: 0, lie: 1, heading: 0.42 - nose(TILT, YAW), tilt: TILT + 0.06 * Math.sin(t * 1.1), yaw: YAW + 0.05 * Math.sin(t * 0.8),
    cx, cy, unit: (cols * 0.82) / LONG,
  }, plane, depth.subarray(0, cols * rows))
  seeCoin(n, n, (COIN.r * cols), { turn, tip: 0.2 + 0.04 * Math.sin(t * 0.8), light: -0.3 + 0.3 * Math.sin(t * 0.7) }, coin, depth.subarray(0, n * n))

  const dots: Dots = COLORS.map(() => [])
  const put = (col: number, row: number, shade: number, from: number) => {
    const lit = 1 - Math.min(1, Math.max(0, shade))
    dots[from + Math.round(lit * (LEVELS - 1))].push({ x: (col + 0.5) * cell, y: (row + 0.5) * cell, r: cell * (0.16 + 0.3 * lit) })
  }
  const left = Math.round(COIN.x * cols - n / 2), top = Math.round(COIN.y * rows - n / 2)
  const under = (col: number, row: number) => { const x = col - left, y = row - top; return x >= 0 && y >= 0 && x < n && y < n ? coin[y * n + x] : -1 }
  // a clear ring round the coin, so the two don't run together
  const clear = (col: number, row: number) =>
    col < left - 2 || row < top - 2 || col > left + n + 1 || row > top + n + 1 ||
    (under(col, row) < 0 && under(col + 2, row) < 0 && under(col - 2, row) < 0 && under(col, row + 2) < 0 && under(col, row - 2) < 0)
  for (let i = 0; i < plane.length; i++) if (plane[i] >= 0 && clear(i % cols, Math.floor(i / cols))) put(i % cols, Math.floor(i / cols), 0.72 * (1 - plane[i]), 0) // the other way round: its outline is what's bright
  for (let i = 0; i < coin.length; i++) if (coin[i] >= 0) put(left + (i % n), top + Math.floor(i / n), Math.max(0, coin[i] * 1.15 - 0.3), LEVELS) // gold catches more light
  // the way it came: up from the bottom left to its tail
  for (let i = 0; i <= 12; i++) {
    const s = i / 14, u = 1 - s
    dots[LEVELS - 1].push({ x: (0.02 * u * u + 0.2 * 2 * u * s + 0.235 * s * s) * cols * cell, y: (0.93 * u * u + 0.94 * 2 * u * s + 0.63 * s * s) * rows * cell, r: 1 + 0.9 * s })
  }
  return dots
}
