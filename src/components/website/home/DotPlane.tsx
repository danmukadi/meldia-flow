'use client'

import { useEffect, useRef, useState } from 'react'
import { dot, ease, fitted, flight, GAP, LONG, middles, nose, PIECES, see, TILT, YAW, type Room } from './plane'

// The hero's picture: a banknote made of dots folds itself into a paper plane, flies once round a loop and comes to
// rest, hovering, with a dotted trail showing the way it went. It plays once; after that it only drifts.
// A click unfolds it again, larger, and tears it into pieces as wide as what each thing costs; another folds it back.
// It keeps to the empty space between the title and the text, measured on the page (data-above and data-below there).
// Rests while it's off screen; with "reduce motion" the plane is already there, with its trail.

const FAINT = 'rgba(120, 90, 0, 0.17)'
const TRAIL = '#0B6B4F'
const FOLD_AT = 1.5, OFF_AT = 4.1, FLIGHT = 2.9 // seconds: the whole arrival takes 7
const OPENING = 2.4
const part = (q: number, from: number, to: number) => ease((q - from) / (to - from))

export default function DotPlane({ className }: { className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [open, setOpen] = useState(false)
  const wanted = useRef(false)
  const redraw = useRef(() => {})

  useEffect(() => { wanted.current = open; redraw.current() }, [open])

  useEffect(() => {
    const cv = canvas.current
    const ctx = cv?.getContext('2d')
    if (!cv || !ctx) return
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches

    const panel = cv.closest<HTMLElement>('[data-hero]')
    const above = panel?.querySelector<HTMLElement>('[data-above]'), below = panel?.querySelector<HTMLElement>('[data-below]')
    let room: Room = { w: 0, top: 0, bottom: 0 }, middle = 0
    let w = 0, h = 0, cell = 4, cols = 0, rows = 0, unit = 0
    let shade = new Float32Array(0), depth = new Float32Array(0), wait = new Float32Array(0)
    let trail: { x: number; y: number; s: number }[] = []
    let raf = 0, last = 0, t = still ? 60 : 0, q = 0 // q: how far it's opened up, 0 to 1
    let named = 0 // seconds since the pieces settled; their names come in after that
    let wide = 0 // the opened note's scale, against the plane's
    const mono = getComputedStyle(cv).fontFamily
    const want = { x: 0, y: 0 }, lean = { x: 0, y: 0 }

    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      const s = ease((t - OFF_AT) / FLIGHT)
      const here = flight(s, room), ahead = flight(Math.min(1, s + 0.004), room), behind = flight(Math.max(0, s - 0.004), room)
      const arrived = still ? 0 : ease((t - OFF_AT - FLIGHT) / 1.5)
      if (still) { q = wanted.current ? 1 : 0; named = q * 9 }
      const go = part(q, 0, 0.55), cut = part(q, 0.74, 1)
      const lie = ease((t - FOLD_AT - 1.5) / 1.2) * (1 - part(q, 0, 0.42))
      const moving = Math.atan2(behind.y - ahead.y, ahead.x - behind.x)
      const tilt = TILT + arrived * 0.06 * Math.sin(t * 1.1) + lean.y * 0.2, yaw = YAW + arrived * 0.05 * Math.sin(t * 0.8) - lean.x * 0.25
      const x = here.x + (w / 2 - here.x) * go, y = here.y + (middle - here.y) * go + arrived * (6 - 3 * go) * Math.sin(t * 1.3)
      const scale = unit * (1 + (wide - 1) * go)
      see(cols, rows, {
        corners: ease((t - FOLD_AT) / 0.75) * (1 - part(q, 0.5, 0.74)), sides: ease((t - FOLD_AT - 0.7) / 0.75) * (1 - part(q, 0.3, 0.6)), body: ease((t - FOLD_AT - 1.4) / 0.9) * (1 - part(q, 0.04, 0.36)), cut,
        lie, heading: (moving - nose(TILT, YAW)) * lie, tilt, yaw,
        cx: x / cell - 0.5, cy: y / cell - 0.5, unit: scale,
      }, shade, depth)

      ctx.fillStyle = TRAIL
      for (const p of trail) {
        const gone = s - p.s
        if (gone <= 0 || Math.hypot(p.x - here.x, p.y - here.y) < unit * cell * LONG * 0.42) continue // it starts behind the tail
        ctx.globalAlpha = (1 - part(q, 0, 0.25)) * Math.min(1, gone * 14) * (0.35 + 0.55 * p.s)
        ctx.beginPath()
        ctx.arc(p.x, p.y, 1.9, 0, 6.29)
        ctx.fill()
      }
      ctx.globalAlpha = 1

      for (let i = 0; i < shade.length; i++) {
        const col = i % cols, row = Math.floor(i / cols)
        const grown = shade[i] < 0 ? 0 : still || t > 1.4 ? 1 : Math.min(1, Math.max(0, (t - wait[i]) / 0.4))
        if (!grown) {
          if (col % 2 || row % 2) continue
          ctx.fillStyle = FAINT
          ctx.beginPath()
          ctx.arc((col + 0.5) * cell, (row + 0.5) * cell, 0.9, 0, 6.29)
          ctx.fill()
          continue
        }
        const d = dot(shade[i], cell)
        ctx.fillStyle = d.color
        ctx.beginPath()
        ctx.arc((col + 0.5) * cell, (row + 0.5) * cell, d.r * grown, 0, 6.29)
        ctx.fill()
      }

      if (named > 0) {
        ctx.fillStyle = '#2A2205'
        ctx.font = `${w < 640 ? 10 : 13}px ${mono}`
        ctx.textAlign = 'center'
        PIECES.forEach((p, i) => {
          const shown = ease((named - 0.12 - i * 0.09) / 0.4) // one after another, left to right
          ctx.globalAlpha = shown
          ctx.fillText(p.name, x + middles[i] * scale * cell, y + 0.56 * scale * cell + (w < 640 ? 16 : 24) + 6 * (1 - shown))
        })
        ctx.globalAlpha = 1
      }
    }

    const fit = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = cv.clientWidth
      h = cv.clientHeight
      cv.width = Math.round(w * dpr)
      cv.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      // offsets, not boxes on screen: the words are still sliding into place
      room = { w, top: above ? above.offsetTop + above.offsetHeight : h * 0.2, bottom: below ? below.offsetTop : h * 0.7 }
      const fit = fitted(room), long = fit.long
      middle = fit.middle - 10 // room for the pieces' names under it
      const rest = flight(1, room), button = cv.parentElement!.style
      for (const [name, value] of Object.entries({ x: rest.x, y: rest.y, w: long * 0.9, h: long * 0.68, middle, ow: fit.opened, oh: fit.opened * 0.38 })) button.setProperty(`--${name}`, `${value}px`)
      cell = Math.max(2.2, long / 88)
      cols = Math.floor(w / cell)
      rows = Math.floor(h / cell)
      unit = long / LONG / cell
      wide = fit.opened / (LONG + 4 * GAP) / cell / unit
      shade = new Float32Array(cols * rows)
      depth = new Float32Array(cols * rows)
      wait = Float32Array.from({ length: cols * rows }, (_, i) => 0.1 + 0.85 * (((i * 7919) % 997) / 997))
      trail = []
      let from = flight(0, room), far = 0
      for (let i = 1; i <= 2000; i++) {
        const p = flight(i / 2000, room)
        far += Math.hypot(p.x - from.x, p.y - from.y)
        if (far > 13) { trail.push({ ...p, s: i / 2000 }); far = 0 }
        from = p
      }
      draw()
    }
    // The preloader may still be covering the page (Opening.tsx). Drawing is a lot of work, and would make it stutter, so
    // nothing is drawn or started until it's all the way gone.
    let covered = true
    const tick = (ms: number) => {
      covered = covered && document.querySelector('.preloader[data-opening]:not([hidden])') !== null
      if (covered) { raf = requestAnimationFrame(tick); return }
      const dt = last ? Math.min(0.25, (ms - last) / 1000) : 0
      last = ms
      t += dt
      const k = 1 - Math.exp(-dt * 4)
      q = Math.min(1, Math.max(0, q + ((wanted.current ? 1 : -1) * dt) / OPENING))
      named = q === 1 && wanted.current ? named + dt : Math.max(0, Math.min(named, 0.9) - dt * 5) // and leave first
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
    redraw.current = () => { if (still) draw() }
    const area = cv.parentElement ?? cv
    const resized = new ResizeObserver(fit)
    const seen = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf)
      last = 0
      if (e.isIntersecting && !still) raf = requestAnimationFrame(tick)
    })
    resized.observe(cv)
    if (above) resized.observe(above)
    if (below) resized.observe(below)
    seen.observe(cv)
    area.addEventListener('pointermove', onMove)
    area.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(raf)
      resized.disconnect()
      seen.disconnect()
      area.removeEventListener('pointermove', onMove)
      area.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return (
    <div className={`relative font-geist-mono ${className ?? ''}`}>
      <canvas
        ref={canvas}
        role='img'
        aria-label={open ? 'A banknote torn into pieces, each as wide as its share: rent, food, car, fun and what’s left over.' : 'A banknote folded into a paper plane, with a dotted trail behind it.'}
        className='block h-full w-full'
      />
      {/* over the plane, and then over the opened note */}
      <button
        type='button'
        aria-label={open ? 'Fold it back into a plane' : 'Unfold the plane'}
        onClick={() => setOpen(o => !o)}
        className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2A2205] ${open ? 'left-1/2 top-(--middle) h-(--oh) w-(--ow)' : 'left-(--x) top-(--y) h-(--h) w-(--w)'}`}
      />
    </div>
  )
}
