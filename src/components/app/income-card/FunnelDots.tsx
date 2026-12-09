'use client'

import { useEffect, useRef } from 'react'
import { runCanvasLoop } from '../canvasLoop'

// ---- Funnel shape -------------------------------------------------------

// Default funnel height in each of its 4 blocks, as a fraction of the area's
// height (1 = full height). Each block is flat. page.tsx passes its own steps
// (from the period's numbers), so this is only a fallback.
export const FUNNEL_STEPS = [0.65, 0.46, 0.32, 0.2]

// Width of each block, in card columns (the card has 5). Full columns keep the
// steps on the dashed lines; a smaller last number ends the funnel sooner.
export const FUNNEL_WIDTHS = [1, 1, 1, 1]

// How many card columns the funnel spans (page.tsx sizes the funnel from this).
export const FUNNEL_COLUMNS = FUNNEL_WIDTHS.reduce((a, b) => a + b, 0)

// How much of a column the step down into the next block takes.
// 0 = hard vertical step, larger = longer slope.
export const FUNNEL_SLOPE = 0.12

// Where each block starts and ends, from 0 (left end) to 1 (right end).
const blockEdges = (widths = FUNNEL_WIDTHS) => {
  const total = widths.reduce((a, b) => a + b, 0)
  let acc = 0
  return widths.map((w) => {
    const start = acc / total
    acc += w
    return { start, end: acc / total }
  })
}

// Funnel height (fraction of full height) at horizontal position u (0 = left end, 1 = right end).
export const funnelHeightAt = (u: number, steps = FUNNEL_STEPS, widths = FUNNEL_WIDTHS, slopeFrac = FUNNEL_SLOPE) => {
  const edges = blockEdges(widths)
  const slope = slopeFrac / FUNNEL_COLUMNS // one column's worth of slope, in 0-1 units
  for (let k = 1; k < steps.length; k++) {
    const edge = edges[k].start
    if (Math.abs(u - edge) < slope / 2) {
      const t = (u - (edge - slope / 2)) / slope
      return steps[k - 1] + (steps[k] - steps[k - 1]) * t
    }
  }
  const i = edges.findIndex((e) => u < e.end)
  return steps[i === -1 ? steps.length - 1 : i]
}

// Funnel outline in a 100x100 box, matching funnelHeightAt.
export const funnelPath = (steps = FUNNEL_STEPS, widths = FUNNEL_WIDTHS, slopeFrac = FUNNEL_SLOPE) => {
  const edges = blockEdges(widths)
  const slope = (slopeFrac / FUNNEL_COLUMNS) * 100
  const top: string[] = []
  const bottom: string[] = []
  steps.forEach((h, i) => {
    const start = i === 0 ? 0 : edges[i].start * 100 + slope / 2
    const end = i === steps.length - 1 ? 100 : edges[i].end * 100 - slope / 2
    top.push(`${start} ${50 - h * 50}`, `${end} ${50 - h * 50}`)
    bottom.unshift(`${end} ${50 + h * 50}`, `${start} ${50 + h * 50}`)
  })
  return `M ${top.join(' L ')} L ${bottom.join(' L ')} Z`
}

// ---- Dots ---------------------------------------------------------------

const DOT_SPACING = 4     // px between square centers
const DOT_SIZE = 2        // px, side of each square light
const EDGE_INSET = 3      // px kept clear inside the outline
const BASE_GLOW = 0.18    // brightness of an unlit dot (0-1)

// Each row of dots carries its own streaks: a bright white head with a fading
// tail, moving left to right at one shared speed. Tail length and timing are
// random per streak, so rows flow out of step with each other.
const STREAKS_PER_ROW = [2, 4]     // min, max streaks in a row
const STREAK_SPEED = 0.18          // funnel widths per second (same for every streak)
const STREAK_TAIL = [0.03, 0.08]   // tail length, in funnel widths
const STREAK_GAP = [0.1, 0.6]      // empty stretch before a streak comes round again

// Twinkle mode: squares randomly flash on for a moment.
const TWINKLE_CHANCE = 0.08        // share of squares lit by a twinkle at any moment
const TWINKLE_BRIGHTNESS = 0.9     // how bright a twinkle gets (0-1)
const TWINKLE_SPEED = [0.12, 0.4]  // twinkles per second for each square (min, max); lower = calmer

// Wave mode: a wave of light sweeps from the left end to the right end, then
// starts again from the left. Brightest at its front edge, fading out behind.
const WAVE_SECONDS = 2.4           // time for one sweep across the funnel
const WAVE_TAIL = 0.18             // length of the fade behind the front, in funnel widths
const WAVE_EDGE = 0.008            // how sharp the front edge is (smaller = crisper)
const WAVE_FALLOFF = 3.5           // how fast it fades behind the front (higher = brighter front vs tail)
const WAVE_BRIGHTNESS = 0.6        // peak brightness at the front (0-1), keeps it from going pure white
const WAVE_TAIL_TWINKLE = 0.75     // how much the tail flickers (0 = smooth, 1 = full on/off)
const WAVE_TWINKLE_RATE = 9        // tail flicker speed
const WAVE_PAUSE = 0.4             // dark pause between sweeps, in seconds

// Week = streaks, Month = light wave, Annual = random twinkling.
export type FunnelMode = 'streaks' | 'wave' | 'twinkle'

// Deterministic random numbers per row, so the pattern is stable across resizes.
const seeded = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296
  return seed / 4294967296
}
const between = (rand: () => number, [min, max]: number[]) => min + (max - min) * rand()

type Streak = { speed: number; tail: number; cycle: number; offset: number }

const streaksForRow = (row: number): Streak[] => {
  const rand = seeded((row + 1000) * 7919)
  const count = Math.round(between(rand, STREAKS_PER_ROW))
  return Array.from({ length: count }, () => {
    const tail = between(rand, STREAK_TAIL)
    const cycle = 1 + tail + between(rand, STREAK_GAP) // full lap, in funnel widths
    return { speed: STREAK_SPEED, tail, cycle, offset: rand() * cycle }
  })
}

// Stable pseudo-random number (0-1) for a square, from its column and row.
const hash = (col: number, row: number) => {
  const n = Math.sin(col * 127.1 + row * 311.7) * 43758.5453
  return n - Math.floor(n)
}

// Twinkle brightness (0-1) for a square: each blinks on its own rhythm,
// briefly and only now and then.
const twinkle = (col: number, row: number, seconds: number) => {
  const rate = TWINKLE_SPEED[0] + hash(col, row) * (TWINKLE_SPEED[1] - TWINKLE_SPEED[0])
  const phase = hash(row, col) * 1000
  const wave = (Math.sin(seconds * rate * Math.PI * 2 + phase) + 1) / 2
  // wave is above this for TWINKLE_CHANCE of each cycle
  const threshold = (Math.cos(Math.PI * TWINKLE_CHANCE) + 1) / 2
  return wave > threshold ? ((wave - threshold) / (1 - threshold)) * TWINKLE_BRIGHTNESS : 0
}

// Wave-mode brightness (0-1) for the square at position u (0 = left end,
// 1 = right end), column col, row row.
const waveGlow = (u: number, col: number, row: number, seconds: number) => {
  const loop = WAVE_SECONDS + WAVE_PAUSE
  const t = (seconds % loop) / WAVE_SECONDS // 0-1 during the sweep, >1 during the pause
  // the front travels from the left end until its tail has cleared the right end
  const front = t * (1 + WAVE_TAIL)
  const behind = front - u
  if (behind < 0) return Math.exp(behind / WAVE_EDGE) * WAVE_BRIGHTNESS // just ahead: quick falloff
  if (behind > WAVE_TAIL) return 0

  const along = behind / WAVE_TAIL // 0 at the front, 1 at the end of the tail
  const fade = Math.pow(1 - along, WAVE_FALLOFF)

  // Tail twinkle: each square flickers on its own rhythm, more toward the end of the tail.
  const flicker = (Math.sin(seconds * WAVE_TWINKLE_RATE * (0.5 + hash(col, row)) + hash(row, col) * 1000) + 1) / 2
  const sparkle = 1 - WAVE_TAIL_TWINKLE * Math.min(1, along * 2) * (1 - flicker)

  // a few stray sparkles hang on past the smooth fade
  const stray = flicker > 0.97 && hash(col, row) > 0.6 ? (1 - along) * 0.5 : 0

  return Math.max(fade * sparkle, stray) * WAVE_BRIGHTNESS
}

// Brightness (0-1) of the light at position u in a row at the given time.
const rowGlow = (streaks: Streak[], u: number, seconds: number) => {
  let glow = 0
  for (const s of streaks) {
    const head = ((s.offset + seconds * s.speed) % s.cycle) - s.tail // head runs from -tail to 1 + gap
    const behind = head - u
    if (behind >= 0 && behind <= s.tail) {
      glow = Math.max(glow, Math.pow(1 - behind / s.tail, 2))
    }
  }
  return glow
}

// Lights are white: faint when unlit, bright where a streak passes or a twinkle
// flashes. The rainbow gradient behind them is the SVG fill in page.tsx.
const DOT_COLOR = '#ffffff'

export default function FunnelDots({
  className = '',
  mode = 'streaks',
  steps = FUNNEL_STEPS,
  minVisiblePx,
}: {
  className?: string
  minVisiblePx?: number // keep animating down to this on-screen width (see canvasLoop.ts); the homepage's turned funnel is narrow
  mode?: FunnelMode
  steps?: number[] // block heights; can change every frame while the funnel animates
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  // The animation loop reads the mode from a ref, so switching modes doesn't restart it.
  const modeRef = useRef(mode)
  const stepsRef = useRef(steps)
  const redrawRef = useRef<() => void>(() => {})

  useEffect(() => {
    modeRef.current = mode
    stepsRef.current = steps
    redrawRef.current() // only matters with reduced motion, where nothing loops
  }, [mode, steps])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    let width = 0
    let height = 0
    const rowStreaks = new Map<number, Streak[]>()
    const streaksFor = (row: number) => {
      if (!rowStreaks.has(row)) rowStreaks.set(row, streaksForRow(row))
      return rowStreaks.get(row)!
    }
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const draw = (time: number) => {
      ctx.clearRect(0, 0, width, height)
      const mid = height / 2

      const seconds = time / 1000
      const half = DOT_SIZE / 2

      for (let col = 0, x = DOT_SPACING / 2; x < width; col++, x += DOT_SPACING) {
        const u = x / width
        const reach = funnelHeightAt(u, stepsRef.current) * mid - EDGE_INSET
        if (reach <= 0) continue
        ctx.fillStyle = DOT_COLOR

        const rows = Math.floor(reach / DOT_SPACING)
        for (let r = -rows; r <= rows; r++) {
          const y = mid + r * DOT_SPACING
          const mode = modeRef.current
          const glow =
            mode === 'streaks' ? rowGlow(streaksFor(r), u, seconds)
            : mode === 'wave' ? waveGlow(u, col, r, seconds)
            : twinkle(col, r, seconds)

          // glow drawn right here around lit lights only (cheaper than a CSS
          // blur filter over the whole canvas every frame): a soft square halo
          // plus a wider, fainter one on the brightest
          if (glow > 0.35) {
            ctx.globalAlpha = glow * 0.22
            ctx.fillRect(x - DOT_SIZE * 1.5, y - DOT_SIZE * 1.5, DOT_SIZE * 3, DOT_SIZE * 3)
            if (glow > 0.6) {
              ctx.globalAlpha = glow * 0.07
              ctx.fillRect(x - DOT_SIZE * 3, y - DOT_SIZE * 3, DOT_SIZE * 6, DOT_SIZE * 6)
            }
          }

          ctx.globalAlpha = BASE_GLOW + (1 - BASE_GLOW) * glow
          ctx.fillRect(x - half, y - half, DOT_SIZE, DOT_SIZE)
        }
      }
      ctx.globalAlpha = 1
    }

    // Match the canvas to its on-screen size (sharp on retina screens).
    const resize = () => {
      // clientWidth/Height is the layout size, unaffected by a zoomed (scaled)
      // parent such as the app grid, so the lights don't get stretched.
      const dpr = window.devicePixelRatio || 1
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (reduceMotion) draw(0)
    }

    redrawRef.current = () => {
      if (reduceMotion) draw(0)
    }

    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    resize()

    // Respect the OS "reduce motion" setting: show the dots, skip the animation.
    // Otherwise animate at 30fps, paused while off-screen (see canvasLoop.ts).
    const stopLoop = reduceMotion ? () => {} : runCanvasLoop(canvas, draw, 30, minVisiblePx)

    return () => {
      stopLoop()
      observer.disconnect()
    }
  }, [minVisiblePx])

  return <canvas ref={canvasRef} className={className} aria-hidden='true' />
}
