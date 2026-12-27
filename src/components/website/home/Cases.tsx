'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import CheckerLoader from '@/components/app/CheckerLoader'
import ScaledPicture from '@/components/website/ScaledPicture'
import { cut } from './CutCard'
import { useOnScreen } from './OnScreen'
import SystemBoard from './SystemBoard'
import { CASES, HEIGHT, WIDTH } from './systems'

// Cases of a system getting better, set like reviews: one at a time, with the before and the after side by side, who it is
// and what they changed. It moves round by itself while it's on screen, and waits while it's pointed at or tabbed into;
// once someone picks a case it stays with them. These are examples, and say so: until there are real people's cases to
// show, no names, quotes or ratings.

const EACH = 7000 // ms

// Everything is on the page all along and the panels never move, so nothing blinks when the case changes. The cards sit in
// the same places in every case: the next board fades in over the last one, which only goes once it's covered.
const over = (now: boolean) => `[grid-area:1/1] transition-opacity motion-reduce:transition-none ${now ? 'z-10 opacity-100 duration-700 ease-in-out' : 'opacity-0 delay-700 duration-0'}`
// Words can't be laid over words: the old ones leave, then the new ones come.
const words = (now: boolean) => `[grid-area:1/1] transition-[opacity,translate] motion-reduce:transition-none ${now ? 'opacity-100 delay-250 duration-400 ease-out' : 'translate-y-1 opacity-0 duration-200 ease-in'}`

// The two stack under 1024px. Where a panel is too narrow for a whole system to be read (on a phone, and side by side
// under 1200px), both go in close on the same corner of it:
// the bill that changes most and the savings, with the lines that lead to them fading in from the left, like a board that goes on.
const CLOSE = { x: 1250, y: 90, width: WIDTH - 1250, height: 830 }
const narrow = '(max-width: 639px), (min-width: 1024px) and (max-width: 1199px)'
const useNarrow = () => useSyncExternalStore(
  changed => { const m = matchMedia(narrow); m.addEventListener('change', changed); return () => m.removeEventListener('change', changed) },
  () => matchMedia(narrow).matches,
  () => false,
)

function Side({ side, at, on }: { side: 'before' | 'after'; at: number; on: boolean }) {
  const good = side === 'after', near = useNarrow()
  const view = near ? CLOSE : { x: 0, y: 0, width: WIDTH, height: HEIGHT }
  return (
    <div className='min-w-0 bg-center p-5 lg:p-7' style={{ clipPath: cut('1.5rem'), backgroundColor: good ? '#D9EFE0' : '#FBE3DA', backgroundImage: `radial-gradient(${good ? 'rgba(11,107,79,0.26)' : 'rgba(190,70,30,0.22)'} 1px, transparent 1.2px)`, backgroundSize: '12px 12px' }}>
      <div className='flex items-baseline justify-between gap-4 font-geist-mono text-sm'>
        <p>{good ? 'After' : 'Before'}</p>
        <div className='grid justify-items-end'>
          {CASES.map((c, i) => {
            const left = Math.round(c[side].found.leftOver)
            return (
              <p key={c.who} aria-hidden={i !== at} className={words(i === at)}>
                <span className={`font-sans text-3xl font-medium tracking-[-0.04em] tabular-nums lg:text-4xl ${left < 0 ? 'text-[#C2361B]' : 'text-[#0B6B4F]'}`}>{left < 0 ? '−' : '+'}${Math.abs(left)}</span> a month
              </p>
            )
          })}
        </div>
      </div>
      <div inert className={near ? 'ml-auto mt-3 max-w-[24rem] overflow-hidden [mask-image:linear-gradient(to_right,transparent_14%,black_26%)]' : 'mt-5'}>
        <ScaledPicture width={view.width} height={view.height}>
          <div className='grid' style={{ width: WIDTH, height: HEIGHT, marginLeft: -view.x, translate: `0 ${-view.y}px` }}>
            {on && CASES.map((c, i) => <div key={c.who} className={`relative ${over(i === at)}`}><SystemBoard system={c[side]} /></div>)}
          </div>
        </ScaledPicture>
      </div>
    </div>
  )
}

export default function Cases() {
  const section = useRef<HTMLElement>(null)
  const on = useOnScreen(section)
  const [at, setAt] = useState(0)
  const [held, setHeld] = useState(false)
  const [picked, setPicked] = useState(false)

  useEffect(() => {
    if (!on || held || picked || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setTimeout(() => setAt((at + 1) % CASES.length), EACH)
    return () => clearTimeout(t)
  }, [at, on, held, picked])

  const go = (to: number) => { setPicked(true); setAt((to + CASES.length) % CASES.length) }
  const step = 'flex h-11 w-11 cursor-pointer items-center justify-center border border-[#2A2205]/30 text-xl transition-[transform,border-color] duration-150 hover:border-[#2A2205] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2A2205]'

  return (
    <section ref={section} id='cases' aria-labelledby='cases-title' className='bg-white px-4 pb-16 pt-4 text-[#2A2205] sm:px-8 lg:pb-32 lg:pt-8'>
      <div className='mx-auto max-w-[84rem]' onPointerEnter={e => { if (e.pointerType === 'mouse') setHeld(true) }} onPointerLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
        <div className='flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between'>
          <div>
            {/* set like the app's Command Center, as in the sections above */}
            <div className='flex items-center gap-2 font-jetbrains-mono text-xs'>
              <span aria-hidden className='h-[15px] w-[15px]'>{on && <CheckerLoader />}</span>
              <span aria-hidden className='ml-1 text-gray-500'>Ready</span>
              <span aria-hidden className='relative flex h-1.5 w-1.5'>
                <span className={`absolute inline-flex h-full w-full rounded-full bg-black opacity-60 motion-reduce:hidden ${on ? 'animate-ping' : ''}`} />
                <span className='relative inline-flex h-1.5 w-1.5 rounded-full bg-black' />
              </span>
              <p className='text-black'>Example Cases</p>
            </div>
            <h2 id='cases-title' className='mt-3 font-outfit text-3xl font-medium leading-none tracking-[-0.05em] lg:text-[2.75rem]'>Build your strongest system</h2>
          </div>
          <p className='max-w-[24rem] text-pretty font-jetbrains-mono text-[13px] leading-relaxed text-[#2A2205]/75 lg:text-right'>The same income, before and after it’s mapped out and put to work.</p>
        </div>

        <div className='mt-8 grid gap-4 lg:grid-cols-2 lg:mt-10 lg:gap-6'>
          <Side side='before' at={at} on={on} />
          <Side side='after' at={at} on={on} />
        </div>
        <div aria-live={picked ? 'polite' : 'off'} className='mt-7 grid lg:max-w-[46rem]'>
          {CASES.map((c, i) => (
            <div key={c.who} aria-hidden={i !== at} className={words(i === at)}>
              <h3 className='font-outfit text-2xl font-medium leading-tight tracking-[-0.03em] lg:text-3xl'>{c.who}</h3>
              <p className='mt-2 text-pretty font-jetbrains-mono text-sm leading-relaxed text-[#2A2205]/80'>{c.story}</p>
            </div>
          ))}
        </div>

        <div className='mt-5 flex items-center gap-3'>
          <button type='button' aria-label='Previous case' onClick={() => go(at - 1)} className={step}><i aria-hidden className='bx bx-left-arrow-alt' /></button>
          <button type='button' aria-label='Next case' onClick={() => go(at + 1)} className={step}><i aria-hidden className='bx bx-right-arrow-alt' /></button>
          <div className='ml-2 flex'>
            {CASES.map((c, i) => (
              <button key={c.who} type='button' aria-label={c.who} aria-pressed={i === at} onClick={() => go(i)} className='flex h-11 w-9 cursor-pointer items-center justify-center focus-visible:outline-2 focus-visible:outline-[#2A2205]'>
                <span className={`h-2.5 w-2.5 transition-colors duration-200 ${i === at ? 'bg-[#0B6B4F]' : 'bg-[#2A2205]/25'}`} />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
