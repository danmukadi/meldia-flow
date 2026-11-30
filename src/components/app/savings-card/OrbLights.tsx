'use client'

import { useEffect, useRef } from 'react'
import { runCanvasLoop } from '../canvasLoop'

// White square lights on the savings orb, drawn as a real sphere in 3D:
//   - the squares sit evenly on the sphere's surface, which slowly turns; only
//     the front half shows, and squares shrink and dim toward the rim, so it
//     reads as a ball rather than a flat disc
//   - Month: shooting stars fly along great circles around the sphere (curving
//     with it), with a bright head and a fading tail, and pass round behind it
//   - Annual: fireworks - bursts of light pop on the sphere's surface, their
//     rings spreading out over the curve, sparkling and fading

const POINTS = 1500 // squares spread over the whole sphere (about half face us)
const DOT_SIZE = 2.2 // px, a square facing us head-on
const BASE_GLOW = 0.18 // resting squares
const EDGE_INSET = 6 // keep lights off the glowing border
const SPIN = 0.12 // radians per second the sphere turns
const TILT = 0.35 // tilt of the spin axis toward us, radians

const STARS = 4
const STAR_SPEED = [0.9, 1.4] // radians per second around their orbit
const STAR_TAIL = [0.5, 0.9] // tail length, radians of orbit
const STAR_WIDTH = 0.07 // how close to the orbit a square must be to light up (sphere radii)

const BURSTS = 7 // fireworks in rotation (Annual)
const BURST_SECONDS = [1.2, 1.8] // how long a burst takes to spread and fade
const BURST_WAIT = [0.1, 0.9] // seconds before that burst pops again somewhere else
const BURST_REACH = [0.6, 1.0] // how far a burst's ring spreads (radians over the sphere)
const BURST_RING = 0.16 // ring thickness (radians)
const BURST_FLASH = 0.18 // radius of the bright flash where a burst pops (radians)

type Vec = [number, number, number]
const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a: Vec, b: Vec): Vec => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const norm = (a: Vec): Vec => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1
  return [a[0] / l, a[1] / l, a[2] / l]
}

// deterministic random, so the pattern is stable
const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647
  return (seed - 1) / 2147483646
}
const between = (rand: () => number, [min, max]: number[]) => min + rand() * (max - min)

export default function OrbLights({ className = '', mode = 'month' }: { className?: string; mode?: 'month' | 'year' }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  // read from a ref so switching modes doesn't restart the animation
  const modeRef = useRef(mode)
  useEffect(() => {
    modeRef.current = mode
  }, [mode])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const dpr = window.devicePixelRatio || 1
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const cx = w / 2
    const cy = h / 2
    const radius = Math.min(w, h) / 2 - EDGE_INSET

    // Evenly spread points on a unit sphere (Fibonacci sphere).
    const points: Vec[] = Array.from({ length: POINTS }, (_, i) => {
      const y = 1 - (2 * (i + 0.5)) / POINTS
      const r = Math.sqrt(1 - y * y)
      const a = i * Math.PI * (3 - Math.sqrt(5))
      return [Math.cos(a) * r, y, Math.sin(a) * r]
    })

    // Shooting stars: each orbits a random great circle (plane through the
    // center), described by two perpendicular unit vectors u, v in that plane.
    const rand = seeded(7)
    const stars = Array.from({ length: STARS }, () => {
      const axis = norm([between(rand, [-1, 1]), between(rand, [-1, 1]), between(rand, [-1, 1])])
      const u = norm(cross(axis, Math.abs(axis[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]))
      const v = cross(axis, u)
      return { axis, u, v, speed: between(rand, STAR_SPEED), tail: between(rand, STAR_TAIL), offset: rand() * Math.PI * 2 }
    })

    // Fireworks (Annual): each burst pops at a spot on the sphere, its ring
    // spreads over the surface and fades; the next pop of that burst is at a
    // new spot (picked from the cycle number, so it's stable frame to frame).
    const bursts = Array.from({ length: BURSTS }, (_, i) => {
      const r = seeded(100 + i)
      const duration = between(r, BURST_SECONDS)
      return { duration, cycle: duration + between(r, BURST_WAIT), offset: r() * 3, reach: between(r, BURST_REACH), seed: i * 1000 }
    })
    const burstState = (b: (typeof bursts)[number], seconds: number) => {
      const t = seconds + b.offset
      const n = Math.floor(t / b.cycle)
      const age = t - n * b.cycle
      if (age > b.duration) return null
      const r = seeded(b.seed + n + 1)
      // a spot on the front of the sphere (in view coordinates), kept to the
      // upper-left part, which is what shows on the card (the rest runs off
      // the card's lower-right corner)
      const center = norm([between(r, [-0.85, 0.15]), between(r, [-0.85, 0.15]), 0.5 + r() * 0.5])
      return { center, progress: age / b.duration, reach: b.reach }
    }
    // tiny per-square sparkle, so burst rings glitter instead of being solid
    const sparkle = (x: number, y: number, seconds: number) => (Math.sin(x * 12.9898 + y * 78.233 + Math.floor(seconds * 12) * 43.17) + 1) / 2

    const draw = (time: number) => {
      const seconds = time / 1000
      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = '#ffffff'
      const fireworks = modeRef.current === 'year'
      const liveBursts = fireworks ? bursts.map((b) => burstState(b, seconds)) : []

      // turn the sphere around its (tilted) vertical axis
      const a = seconds * SPIN
      const cosA = Math.cos(a), sinA = Math.sin(a)
      const cosT = Math.cos(TILT), sinT = Math.sin(TILT)

      for (const p of points) {
        // star glow is worked out on the sphere itself (before turning), so
        // stars fly over the surface
        let glow = 0
        for (const s of fireworks ? [] : stars) {
          if (Math.abs(dot(p, s.axis)) > STAR_WIDTH) continue // not on this star's orbit
          const angle = Math.atan2(dot(p, s.v), dot(p, s.u))
          const head = seconds * s.speed + s.offset
          const behind = (((head - angle) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)
          if (behind <= s.tail) glow = Math.max(glow, 1 - behind / s.tail)
        }

        // spin (around y), then tilt toward the viewer (around x)
        const x1 = p[0] * cosA + p[2] * sinA
        const z1 = -p[0] * sinA + p[2] * cosA
        const y2 = p[1] * cosT - z1 * sinT
        const z2 = p[1] * sinT + z1 * cosT
        if (z2 <= 0) continue // back of the sphere: hidden

        // fireworks glow, in view coordinates (bursts sit on the visible face)
        if (fireworks) {
          const v: Vec = [x1, y2, z2]
          for (const b of liveBursts) {
            if (!b) continue
            const dist = Math.acos(Math.max(-1, Math.min(1, dot(v, b.center)))) // angle over the surface
            // ring races out fast, then slows (ease-out), like a real burst
            const ring = (1 - (1 - b.progress) ** 2) * b.reach
            const fade = 1 - b.progress * b.progress // stays bright, then drops off
            // the expanding ring, glittering
            const onRing = 1 - Math.abs(dist - ring) / BURST_RING
            if (onRing > 0) glow = Math.max(glow, Math.min(1, onRing * 1.3) * fade * (0.75 + 0.25 * sparkle(x1, y2, seconds)))
            // a faint glittering fill inside the ring (the falling sparks)
            if (dist < ring && sparkle(y2, x1, seconds) > 0.82) glow = Math.max(glow, 0.55 * fade)
            // a bright flash where it pops, in the first moment
            if (b.progress < 0.2 && dist < BURST_FLASH) glow = Math.max(glow, 1 - b.progress / 0.2)
          }
        }

        // project; squares facing us are full size and bright, edge-on ones small and dim
        const sx = cx + x1 * radius
        const sy = cy + y2 * radius
        const size = DOT_SIZE * (0.45 + 0.55 * z2)
        const depth = 0.35 + 0.65 * z2

        if (glow > 0.5) {
          ctx.globalAlpha = glow * 0.22 * depth
          ctx.fillRect(sx - size * 1.5, sy - size * 1.5, size * 3, size * 3)
          if (glow > 0.85) {
            ctx.globalAlpha = 0.12 * depth
            ctx.fillRect(sx - size * 3, sy - size * 3, size * 6, size * 6)
          }
        }
        ctx.globalAlpha = (BASE_GLOW + (1 - BASE_GLOW) * glow) * depth
        ctx.fillRect(sx - size / 2, sy - size / 2, size, size)
      }
      ctx.globalAlpha = 1
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      draw(0)
      return
    }
    // 30fps, paused while off-screen (see canvasLoop.ts)
    return runCanvasLoop(canvas, draw)
  }, [])

  return <canvas ref={canvasRef} className={className} aria-hidden='true' />
}
