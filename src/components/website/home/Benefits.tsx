'use client'

import { useEffect, useRef, useState } from 'react'
import CheckerLoader from '@/components/app/CheckerLoader'
import { groupSize } from '@/lib/flow/geometry'
import { INCOME_FLOW_SIZE, SAVING_SIZE } from '@/lib/flow/constants'
import CutCard from './CutCard'
import { useOnScreen } from './OnScreen'
import SystemBoard, { type Part } from './SystemBoard'
import { HEIGHT, SYSTEMS, WIDTH } from './systems'

// The benefits: the mirror of "How it works" (Simulation.tsx), right under it with nothing in between. The tall dark
// card, bottom left, says one benefit at a time in a few big words, and its button goes to the next. Behind it the
// board shows a fuller, realistic system (systems.ts) in the app's own cards, with the part that benefit is about
// picked out. The cards are only a picture.

const BENEFITS: { title: string; text: string; system: number; part: Part }[] = [
  { title: 'Build your best system', text: 'Move things around until it works.', system: 0, part: 'all' },
  { title: 'Keep more of what you make', text: 'Spot the costs that quietly add up.', system: 1, part: 'groups' },
  { title: 'Know what you need to earn', text: 'See if your income carries your life.', system: 1, part: 'incomes' },
  { title: 'See your whole picture', text: 'Pay, bills and savings, all connected.', system: 2, part: 'all' },
  { title: 'Test big decisions first', text: 'Try a new rent or goal before you commit.', system: 2, part: 'decisions' },
]

export default function Benefits() {
  const section = useRef<HTMLElement>(null)
  const on = useOnScreen(section)
  const [size, setSize] = useState({ w: 1440, h: 684, wide: true })
  const [at, setAt] = useState(0)
  const { title, text, system, part } = BENEFITS[at]

  useEffect(() => {
    const el = section.current
    if (!el) return
    const resized = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight, wide: window.innerWidth > 1024 }))
    resized.observe(el)
    return () => resized.disconnect()
  }, [])

  // The board is in the middle of the section, as big as fits under the title without reaching the dark card (which is
  // narrow for that reason; on a small screen the board sits between the two).
  const { w, h, wide } = size
  const beside = wide ? 32 + Math.min(320, w * 0.2) + 16 : 12 // kept clear on each side
  const phone = w < 640
  const top = wide ? 132 : phone ? 108 : 118, down = h - top - (wide ? 24 : phone ? 236 : 170)
  // A phone can't show a whole system at a size anyone can read, so it goes in close on what the benefit is about.
  const { board } = SYSTEMS[system]
  const close = part === 'groups' ? [board.expenseGroups[0].position, groupSize(board.expenseGroups[0])] as const : part === 'decisions' ? [board.savingFlows[0].position, SAVING_SIZE] as const : [board.incomeFlows[0].position, INCOME_FLOW_SIZE] as const
  const both = part === 'incomes' ? (board.incomeFlows[1].position.y - board.incomeFlows[0].position.y) / 2 : 0
  const [mx, my] = phone ? [close[0].x + close[1].width / 2, close[0].y + close[1].height / 2 + both] : [WIDTH / 2, HEIGHT / 2]
  const scale = phone ? Math.min(0.4, down / (part === 'incomes' ? 1060 : 520)) : Math.min(0.42, (w - 2 * beside) / WIDTH, down / HEIGHT)

  return (
    <section ref={section} id='benefits' aria-labelledby='benefits-title' className='relative h-[76svh] min-h-[37rem] sm:max-[64.0625rem]:min-h-[44rem] overflow-hidden bg-[#FFF5D6] bg-[radial-gradient(rgba(150,110,0,0.28)_1px,transparent_1.2px)] bg-center bg-size-[24px_24px]'>
      <div className='absolute right-6 top-6 flex flex-col items-end text-right sm:right-8 sm:top-8'>
        <div className='flex items-center gap-2 font-jetbrains-mono text-xs'>
          <span aria-hidden className='h-[15px] w-[15px]'>{on && <CheckerLoader />}</span>
          <span aria-hidden className='ml-1 text-gray-500'>Ready</span>
          <span aria-hidden className='relative flex h-1.5 w-1.5'>
            <span className={`absolute inline-flex h-full w-full rounded-full bg-black opacity-60 motion-reduce:hidden ${on ? 'animate-ping' : ''}`} />
            <span className='relative inline-flex h-1.5 w-1.5 rounded-full bg-black' />
          </span>
          <p className='text-black'>Benefits</p>
        </div>
        <h2 id='benefits-title' className='mt-3 font-outfit text-3xl font-medium leading-none tracking-[-0.05em] text-[#08213D] lg:text-[2.75rem]'>See your money clearly</h2>
      </div>

      {/* on a phone the board is seen close up, so it fades out before it reaches the title, and behind the dark card */}
      <div className='absolute inset-0 max-sm:[mask-image:linear-gradient(transparent_100px,black_132px,black_calc(100%-80px),transparent_calc(100%-40px))]'>
      <div
        key={system}
        inert
        className='absolute left-0 top-0 origin-top-left text-black transition-transform duration-700 ease-[cubic-bezier(0.77,0,0.175,1)] motion-reduce:transition-none'
        style={{ width: WIDTH, height: HEIGHT, transform: `translate(${w / 2 - mx * scale}px, ${top + down / 2 - my * scale}px) scale(${scale})` }}
      >
        {on && <SystemBoard system={SYSTEMS[system]} part={part} />}
      </div>
      </div>

      {/* the card, bottom left (all along the bottom on a small screen) */}
      <CutCard className='absolute inset-x-4 bottom-4 min-h-[12.5rem] sm:inset-x-8 sm:bottom-8 sm:min-h-0 min-[64.0625rem]:left-8 min-[64.0625rem]:right-auto min-[64.0625rem]:min-h-[max(66%,26rem)] min-[64.0625rem]:w-[20vw] min-[64.0625rem]:max-w-[20rem]'>
        <div className='flex flex-col p-5 sm:max-[64.0625rem]:flex-row sm:max-[64.0625rem]:items-center sm:max-[64.0625rem]:gap-6 xl:p-6'>
          <p className='font-geist-mono text-xs text-[#9CC5FF]'>{at + 1} / {BENEFITS.length}</p>
          <div key={title} aria-live='polite' className='mt-3 transition-[opacity,translate] duration-400 max-sm:pb-4 sm:max-[64.0625rem]:mt-0 sm:max-[64.0625rem]:flex-1 ease-out starting:translate-y-2 starting:opacity-0 motion-reduce:transition-none min-[64.0625rem]:mt-auto'>
            <h3 className='text-balance font-sans text-2xl font-medium leading-[1.08] tracking-[-0.03em] xl:text-[2rem]'>{title}</h3>
            <p className='mt-2 text-pretty font-geist-mono text-[13px] leading-relaxed min-[64.0625rem]:mt-3 min-[64.0625rem]:text-xs text-white/75 xl:text-[13px]'>{text}</p>
          </div>
          <button type='button' onClick={() => setAt((at + 1) % BENEFITS.length)} className='w-full shrink-0 cursor-pointer bg-white py-3 max-sm:mt-auto sm:max-[64.0625rem]:w-44 font-geist-mono text-sm text-[#08213D] transition-[transform,background-color] duration-150 hover:bg-[#9CC5FF] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white min-[64.0625rem]:mt-8'>Next benefit</button>
        </div>
      </CutCard>

      <p className='absolute bottom-8 right-8 max-w-[13rem] text-right font-jetbrains-mono text-[13px] leading-relaxed text-[#08213D]/75 max-[64.0625rem]:hidden'>What changes once your income, bills and savings sit on one board.</p>
    </section>
  )
}
