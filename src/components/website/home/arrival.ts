// The way the paper plane comes in over the pricing panel (PricingPlane.tsx): in from the left edge, once round a loop,
// and on to where it rests. With room beside the cards it loops in the left margin, goes behind them and rests by the
// yearly plan; without, it stays in the strip above the title. No drawing here.

type Spot = { x: number; y: number }
export type Path = { spots: Spot[]; long: number } // evenly spaced spots, and how long the plane is, in px

export const STEP = 2 // px between spots
const CARDS = 800 // how wide the two cards are together

export function path(w: number, h: number, wide: boolean): Path {
  const side = (w - CARDS) / 2
  const long = wide ? Math.min(250, side * 0.86) : Math.min(170, w * 0.42)
  const from = wide ? { x: -long * 0.6, y: h * 0.86 } : { x: -long * 0.6, y: 138 }
  const low = wide ? { x: side * 0.46, y: h * 0.74 } : { x: w * 0.2, y: 122 } // the bottom of the loop
  const rest = wide ? { x: w - side * 0.5, y: h * 0.25 } : { x: w * 0.56, y: 88 }
  const r = wide ? side * 0.26 : 24
  const rough: Spot[] = []
  const curve = (a: Spot, b: Spot, c: Spot, d: Spot) => {
    for (let i = 0; i <= 400; i++) {
      const t = i / 400, u = 1 - t
      const mix = (k: 'x' | 'y') => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]
      rough.push({ x: mix('x'), y: mix('y') })
    }
  }
  const run = low.x - from.x, on = rest.x - low.x
  curve(from, { x: from.x + run * 0.4, y: from.y }, { x: low.x - run * 0.4, y: low.y }, low)
  for (let i = 1; i <= 400; i++) {
    const a = (i / 400) * 2 * Math.PI
    rough.push({ x: low.x + r * Math.sin(a), y: low.y - r * (1 - Math.cos(a)) })
  }
  curve(low, { x: low.x + on * 0.4, y: low.y }, { x: rest.x - on * 0.22, y: rest.y + (low.y - rest.y) * 0.3 }, rest)

  // the same line again, in even steps
  const spots = [rough[0]]
  let far = 0
  for (let i = 1; i < rough.length; i++) {
    far += Math.hypot(rough[i].x - rough[i - 1].x, rough[i].y - rough[i - 1].y)
    if (far >= STEP) { spots.push(rough[i]); far = 0 }
  }
  return { spots, long }
}
