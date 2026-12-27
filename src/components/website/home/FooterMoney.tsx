'use client'

import { useEffect, useRef } from 'react'

// The footer's picture on a canvas (worked out in money.ts, which is only fetched when it's nearly on screen). The coin
// is the way to Meldia: it only sways until it's pointed at, then spins, and a click goes to meldia.app. Rests while it's
// off screen; with "reduce motion" it's a still picture.

const REST = -0.6 // the angle the coin sways around: Goldie, a little from the side
const FRAME = 1000 / 30 // it moves slowly, so 30 frames a second is plenty

export default function FooterMoney({ className = '' }: { className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const eager = useRef(false)

  useEffect(() => {
    const cv = canvas.current, ctx = cv?.getContext('2d')
    if (!cv || !ctx) return
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0, last = 0, t = 0, turn = REST, speed = 0, gone = false, near = false
    let art: typeof import('./money') | null = null
    let pic: import('./money').Picture | null = null

    const draw = () => {
      if (!art || !pic) return
      ctx.clearRect(0, 0, cv.clientWidth, cv.clientHeight)
      art.money(pic, t, turn).forEach((dots, i) => {
        ctx.fillStyle = art!.COLORS[i]
        ctx.beginPath()
        for (const d of dots) { ctx.moveTo(d.x + d.r, d.y); ctx.arc(d.x, d.y, d.r, 0, 6.29) }
        ctx.fill()
      })
    }
    const fit = () => {
      if (!art || !cv.clientWidth) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      cv.width = Math.round(cv.clientWidth * dpr)
      cv.height = Math.round(cv.clientHeight * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      pic = art.picture(cv.clientWidth, cv.clientHeight)
      draw()
    }
    const tick = (ms: number) => {
      raf = requestAnimationFrame(tick)
      if (last && ms - last < FRAME - 4) return
      const dt = last ? Math.min(0.08, (ms - last) / 1000) : 0
      last = ms
      t += dt
      speed += ((eager.current ? 5 : 0) - speed) * (1 - Math.exp(-dt * 5))
      turn += speed * dt
      if (!eager.current) {
        // let go, it carries on round to Goldie's side and settles there
        const home = REST + 2 * Math.PI * Math.ceil((turn - REST - 0.4) / (2 * Math.PI)) + 0.2 * Math.sin(t * 0.9)
        turn += (home - turn) * (1 - Math.exp(-dt * 2.5))
      }
      draw()
    }
    const seen = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf)
      last = 0
      near = e.isIntersecting
      if (!near) return
      if (art) { if (!still) raf = requestAnimationFrame(tick); return }
      import('./money').then(m => {
        if (gone || art) return
        art = m
        fit()
        if (near && !still) raf = requestAnimationFrame(tick)
      })
    }, { rootMargin: '200px' })
    const resized = new ResizeObserver(fit)
    seen.observe(cv)
    resized.observe(cv)
    return () => { gone = true; cancelAnimationFrame(raf); seen.disconnect(); resized.disconnect() }
  }, [])

  const fast = () => { eager.current = true }
  const slow = () => { eager.current = false }
  return (
    <div className={`relative aspect-[32/21] ${className}`}>
      <canvas ref={canvas} aria-hidden className='block h-full w-full' />
      {/* over the coin: its middle and size are COIN in money.ts */}
      <a
        href='https://www.meldia.app'
        aria-label='Meldia, at meldia.app'
        onPointerEnter={fast}
        onPointerLeave={slow}
        onFocus={fast}
        onBlur={slow}
        className='absolute left-[77%] top-[63%] aspect-square w-[33%] -translate-x-1/2 -translate-y-1/2 focus-visible:outline-2 focus-visible:outline-white'
      >
        <span className='absolute left-1/2 top-full -translate-x-1/2 whitespace-nowrap font-geist-mono text-sm text-white underline decoration-white/50 underline-offset-4'>meldia.app</span>
      </a>
    </div>
  )
}
