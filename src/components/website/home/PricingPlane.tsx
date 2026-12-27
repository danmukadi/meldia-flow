'use client'

import { useEffect, useRef } from 'react'
import { path, STEP, type Path } from './arrival'
import { dot, ease, LONG, nose, see, TILT, YAW } from './plane'

// The hero's paper plane, back over the pricing panel: it flies in once when the prices come up, leaving its dotted
// trail (arrival.ts), then hovers and leans toward the pointer. It's behind the words and the cards, which never wait
// for it. Rests while it's off screen; with "reduce motion" it's already there.

const CELL = 320 / 88 // the hero's grid, which the panel's faint dots sit on too (Pricing.tsx)
const FLIGHT = 3.6 // seconds
const TRAIL = '#0B6B4F'

export default function PricingPlane() {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const cv = canvas.current, ctx = cv?.getContext('2d')
    const panel = cv?.parentElement
    if (!cv || !ctx || !panel) return
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const roomy = matchMedia('(min-width: 80rem)') // Tailwind's xl, where the panel drops its strip above the title

    let w = 0, h = 0, raf = 0, last = 0, t = still ? 60 : 0, started = still
    let way: Path = { spots: [], long: 0 }
    let unit = 0, n = 0 // the plane's scale, and the square of cells it's drawn in
    let shade = new Float32Array(0), depth = new Float32Array(0)
    const want = { x: 0, y: 0 }, lean = { x: 0, y: 0 }

    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      if (!started || !way.spots.length) return
      const end = way.spots.length - 1
      const p = Math.min(1, t / FLIGHT), at = Math.round((1 - (1 - p) ** 2.2) * end) // comes in fast, and slows to land
      const here = way.spots[at], ahead = way.spots[Math.min(end, at + 6)], behind = way.spots[Math.max(0, at - 6)]
      const rest = still ? 0 : ease((t - FLIGHT) / 1.5)

      ctx.fillStyle = TRAIL
      const gap = Math.round(13 / STEP), tail = Math.round((way.long * 0.42) / STEP)
      for (let i = 0; i < at - tail; i += gap) {
        ctx.globalAlpha = Math.min(1, (at - tail - i) / 40) * (0.35 + 0.55 * (i / end))
        ctx.beginPath()
        ctx.arc(way.spots[i].x, way.spots[i].y, 1.9, 0, 6.29)
        ctx.fill()
      }
      ctx.globalAlpha = 1

      const x = here.x, y = here.y + rest * 5 * Math.sin(t * 1.3)
      const col = Math.round(x / CELL - n / 2), row = Math.round(y / CELL - n / 2)
      const moving = Math.atan2(behind.y - ahead.y, ahead.x - behind.x)
      see(n, n, {
        corners: 1, sides: 1, body: 1, cut: 0, lie: 1, heading: moving - nose(TILT, YAW),
        tilt: TILT + rest * 0.06 * Math.sin(t * 1.1) + lean.y * 0.2, yaw: YAW + rest * 0.05 * Math.sin(t * 0.8) - lean.x * 0.25,
        cx: x / CELL - 0.5 - col, cy: y / CELL - 0.5 - row, unit,
      }, shade, depth)
      for (let i = 0; i < shade.length; i++) {
        if (shade[i] < 0) continue
        const d = dot(shade[i], CELL)
        ctx.fillStyle = d.color
        ctx.beginPath()
        ctx.arc((col + (i % n) + 0.5) * CELL, (row + Math.floor(i / n) + 0.5) * CELL, d.r, 0, 6.29)
        ctx.fill()
      }
    }

    const fit = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = cv.clientWidth
      h = cv.clientHeight
      cv.width = Math.round(w * dpr)
      cv.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      way = path(w, h, roomy.matches)
      unit = way.long / LONG / CELL
      n = Math.ceil(unit * LONG * 1.4)
      shade = new Float32Array(n * n)
      depth = new Float32Array(n * n)
      draw()
    }
    const tick = (ms: number) => {
      const dt = last ? Math.min(0.25, (ms - last) / 1000) : 0
      last = ms
      if (started) t += dt
      const k = 1 - Math.exp(-dt * 4)
      lean.x += (want.x - lean.x) * k
      lean.y += (want.y - lean.y) * k
      draw()
      raf = requestAnimationFrame(tick)
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const b = cv.getBoundingClientRect()
      want.x = ((e.clientX - b.left) / b.width) * 2 - 1
      want.y = ((e.clientY - b.top) / b.height) * 2 - 1
    }
    const onLeave = () => { want.x = 0; want.y = 0 }
    const resized = new ResizeObserver(fit)
    const seen = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf)
      last = 0
      if (e.isIntersecting && !still) raf = requestAnimationFrame(tick)
    })
    // it sets off once the panel is well up the screen
    const ready = new IntersectionObserver(([e]) => { if (e.isIntersecting) { started = true; ready.disconnect() } }, { rootMargin: '0px 0px -45% 0px' })
    resized.observe(cv)
    seen.observe(cv)
    if (!still) ready.observe(cv)
    panel.addEventListener('pointermove', onMove)
    panel.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(raf)
      resized.disconnect()
      seen.disconnect()
      ready.disconnect()
      panel.removeEventListener('pointermove', onMove)
      panel.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return <canvas ref={canvas} aria-hidden className='pointer-events-none absolute inset-0 h-full w-full' />
}
