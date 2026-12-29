'use client'

import { useEffect, useRef } from 'react'
import { runCanvasLoop } from '../canvasLoop'

// 8-bit heartbeat monitor: a grid of faint squares with a glowing red trace
// sweeping left to right like an ECG. The trace is snapped to the grid (one
// lit square per column, joined vertically on the spikes) and leaves a fading
// tail behind the head; it wraps back to the left edge, like a real monitor.

const CELL = 4 // px, square size
const GAP = 3 // px between squares (wider = fewer squares)
const STEP = CELL + GAP
const SWEEP_SECONDS = 2.6 // head crosses the full width in this time
const TAIL = 0.45 // tail length, as a fraction of the width
const SPIKE_AT = 0.38 // where the main spike sits within one beat (0..1); used to center it
const AMPLITUDE = 0.42 // spike height, as a fraction of the grid's height
const PULSE_SECONDS = 1.8 // year mode: time between pulses
const PULSE_WIDTH = 0.28 // year mode: thickness of the pulse ring (fraction of the distance to the edge)
const PULSE_BASE = 0.12 // year mode: resting brightness of every square

// One heartbeat, p = 0..1 across the beat -> height (-1..1, up is positive).
const bump = (p: number, start: number, end: number) =>
  p > start && p < end ? Math.sin(((p - start) / (end - start)) * Math.PI) : 0
const spike = (p: number, start: number, peak: number, end: number) =>
  p > start && p < end ? (p < peak ? (p - start) / (peak - start) : (end - p) / (end - peak)) : 0
const beat = (p: number) =>
  0.15 * bump(p, 0.12, 0.24) - // P wave
  0.2 * spike(p, 0.3, 0.33, 0.35) + // Q dip
  1 * spike(p, 0.34, 0.38, 0.42) - // R spike
  0.4 * spike(p, 0.41, 0.44, 0.48) + // S dip
  0.3 * bump(p, 0.58, 0.74) // T wave

// mode 'month' (default): the heartbeat trace.
// mode 'year': the grid pulses in the income funnel's red-orange colors, a
// ripple from the middle out. intensity (0..1): bigger expense = stronger pulse.
// share (0..1): how much of the income this takes. The whole grid is the income, and this much of it is tinted, from
// the left; the bigger the share, the harder the heartbeat.
// Left out, nothing is tinted and the heartbeat is at full height (an expense group).
export default function HeartbeatGrid({
  className = '',
  mode = 'month',
  intensity = 0.6,
  beats = 1,
  share,
}: {
  className?: string
  mode?: 'month' | 'year'
  intensity?: number
  // heartbeats across the width; each one's spike sits in the middle of its
  // share (1 = one pulse in the center)
  beats?: number
  share?: number
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = window.devicePixelRatio || 1
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    canvas.width = w * dpr
    canvas.height = h * dpr
    ctx.scale(dpr, dpr)

    const cols = Math.floor(w / STEP)
    const rows = Math.floor(h / STEP)
    const offsetX = (w - cols * STEP + GAP) / 2
    const offsetY = (h - rows * STEP + GAP) / 2
    const mid = Math.floor(rows / 2)
    const taken = share ? Math.min(cols, Math.max(1, Math.round(cols * share))) : 0 // columns the expense takes
    const force = share === undefined ? 1 : share > 0 ? 0.15 + 0.85 * Math.min(1, share / 0.5) : 0 // full height from half the income up; nothing = flat
    // trace row per column, snapped to the grid
    const beatCols = cols / beats
    // shift each beat so its spike lands in the middle of its share of the width
    const traceRow = Array.from({ length: cols }, (_, c) =>
      Math.round(mid - beat((((c % beatCols) / beatCols) + SPIKE_AT - 0.5 + 1) % 1) * rows * AMPLITUDE * force)
    )
    const tailCols = Math.max(1, Math.round(cols * TAIL))

    const square = (c: number, r: number, color: string) => {
      ctx.fillStyle = color
      ctx.fillRect(offsetX + c * STEP, offsetY + r * STEP, CELL, CELL)
    }
    // Glow drawn in the canvas, only around lit squares (cheaper than a CSS blur
    // filter over the whole canvas every frame): a soft halo square behind it.
    const halo = (c: number, r: number, rgb: string, strength: number) => {
      ctx.fillStyle = `rgba(${rgb}, ${0.18 * strength})`
      ctx.fillRect(offsetX + c * STEP - CELL, offsetY + r * STEP - CELL, CELL * 3, CELL * 3)
    }

    // The faint background grid never changes: draw it once, off-screen, and
    // copy it in each frame instead of redrawing every square.
    const gridLayer = document.createElement('canvas')
    gridLayer.width = canvas.width
    gridLayer.height = canvas.height
    const gctx = gridLayer.getContext('2d')
    if (gctx) {
      gctx.scale(dpr, dpr)
      // mid gray: reads the same on white, and shows on dark
      for (let c = 0; c < cols; c++) {
        if (c < taken) gctx.fillStyle = 'rgba(239, 68, 68, 0.26)'
        else gctx.fillStyle = 'rgba(128, 128, 128, 0.09)'
        for (let r = 0; r < rows; r++) gctx.fillRect(offsetX + c * STEP, offsetY + r * STEP, CELL, CELL)
      }
    }

    // Year mode: the whole grid pulses in the income funnel's colors (red on
    // the left to orange on the right). Each pulse ripples out from the middle;
    // `intensity` (0..1, bigger expense = higher) sets how strong it is.
    const lerp = (a: number, b: number, t: number) => Math.round(a + (b - a) * t)
    const funnelColor = (u: number) => {
      // #dc2626 -> #ea580c -> #f97316, like the funnel's fill gradient
      const [from, to, t] = u < 0.5 ? [[220, 38, 38], [234, 88, 12], u / 0.5] : [[234, 88, 12], [249, 115, 22], (u - 0.5) / 0.5]
      return [lerp(from[0], to[0], t), lerp(from[1], to[1], t), lerp(from[2], to[2], t)]
    }
    const drawYear = (seconds: number) => {
      const phase = (seconds % PULSE_SECONDS) / PULSE_SECONDS
      const ring = phase * 1.3 // travels a bit past the edges
      const strength = 0.25 + 0.75 * intensity
      for (let c = 0; c < cols; c++) {
        const [r0, g0, b0] = funnelColor(c / Math.max(1, cols - 1))
        for (let r = 0; r < rows; r++) {
          // distance from the middle, normalized so the ripple reaches the far edges
          const d = Math.hypot((c - cols / 2) / (cols / 2), ((r - rows / 2) / (rows / 2)) * 0.5)
          const onRing = Math.max(0, 1 - Math.abs(d - ring) / PULSE_WIDTH)
          // past its share the grid barely answers
          const alpha = Math.min(1, PULSE_BASE + onRing * strength * (1 - phase * 0.6)) * (share === undefined || c < taken ? 1 : 0.25)
          if (alpha > 0.4) halo(c, r, `${r0}, ${g0}, ${b0}`, alpha)
          square(c, r, `rgba(${r0}, ${g0}, ${b0}, ${alpha})`)
        }
      }
    }

    const draw = (seconds: number) => {
      ctx.clearRect(0, 0, w, h)
      ctx.drawImage(gridLayer, 0, 0, w, h) // faint grid, pre-drawn
      if (mode === 'year') {
        drawYear(seconds)
        return
      }

      const head = Math.floor(((seconds % SWEEP_SECONDS) / SWEEP_SECONDS) * cols)
      for (let age = tailCols - 1; age >= 0; age--) {
        const c = (head - age + cols) % cols
        const fade = 1 - age / tailCols
        const alpha = age === 0 ? 1 : 0.15 + fade * fade * 0.8
        const color = age === 0 ? 'rgba(254, 202, 202, 1)' : `rgba(239, 68, 68, ${alpha})` // head burns pale
        // join to the previous column's row so spikes are solid lines
        const prev = traceRow[(c - 1 + cols) % cols]
        const from = Math.min(prev, traceRow[c])
        const to = Math.max(prev, traceRow[c])
        for (let r = c === 0 ? traceRow[c] : from; r <= (c === 0 ? traceRow[c] : to); r++) {
          if (fade > 0.5) halo(c, r, '239, 68, 68', fade)
          square(c, r, color)
        }
      }
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      draw(SWEEP_SECONDS * 0.7) // a still frame with the trace mid-screen
      return
    }
    // 30fps, paused while off-screen (see canvasLoop.ts)
    return runCanvasLoop(canvas, now => draw(now / 1000))
  }, [mode, intensity, beats, share])

  return <canvas ref={canvasRef} className={className} aria-hidden='true' />
}
