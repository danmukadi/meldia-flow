'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import SuggestedEdit from '@/components/app/board/SuggestedEdit'
import CheckerLoader from '@/components/app/CheckerLoader'
import Sterling, { type SterlingHandle } from '@/components/app/Sterling'
import ExpenseCard from '@/components/app/expense-card/ExpenseCard'
import ExpenseGroupCard from '@/components/app/expense-card/ExpenseGroupCard'
import IncomeFlowCard from '@/components/app/income-card/IncomeFlowCard'
import JumpstartKey from '@/components/app/JumpstartKey'
import SavingsCard from '@/components/app/savings-card/SavingsCard'
import { analyze } from '@/lib/flow/results'
import { incomeShares } from '@/lib/flow/stats'
import type { Board } from '@/lib/flow/types'
import CutCard from './CutCard'
import { useOnScreen } from './OnScreen'
import './simulation.css'

// How it works, as a simulation of a flow: about three quarters of a screen, edge to edge, in a very pale sky blue, dotted
// like a drawing board. The app's own cards arrive one step at a time and connect, while the dark card, bottom right,
// says what's happening. Above the title, top left, a row is set like the app's Command Center (command-center/StatusStrip.tsx).
//
// The card's button moves it on. The cards are a picture here: nothing in them can be clicked. Dummy numbers, but a
// real system: the result and the suggestion come from the app's own analysis (lib/flow/results.ts), and the
// suggestion is previewed the way the app does it (board/SuggestedEdit.tsx).

const SCALE = 0.42 // the diagram never gets bigger than this
const RUN = 2400 // ms the run takes

// The system, as the app holds it. Positions are in the cards' real pixels: the system over
// the pay, and one straight column of what the pay goes to: savings, rent (level with the pay) and the rest, evenly
// spaced. The savings are on top, where there's room beside them for the suggested copy. The plan runs a
// little over on purpose: the app only suggests a change when a month doesn't add up.
const PAY = 'pay'
const board: Board = {
  systemName: 'My money', systemCreatedAt: null, jumpstartPos: { x: 176, y: 204 },
  incomeFlows: [{ id: PAY, source: 'Paycheck', payAmount: 2800, frequency: 'monthly', position: { x: 0, y: 364 } }],
  expenseFlows: [{ id: 'rent', name: 'Rent', amount: 1250, frequency: 'monthly', category: 'Housing', paidBy: PAY, position: { x: 856, y: 444 } }],
  expenseGroups: [{
    id: 'rest', name: 'Everything else', category: 'Other', paidBy: PAY, position: { x: 856, y: 824 },
    items: [{ name: 'Groceries', amount: 420 }, { name: 'Car', amount: 380 }, { name: 'Phone', amount: 60 }, { name: 'Gym', amount: 40 }, { name: 'Streaming', amount: 15.99 }],
  }],
  savingFlows: [{ id: 'fund', name: 'Emergency fund', amount: 700, frequency: 'monthly', purpose: 'Emergency', goal: 10000, fundedBy: PAY, position: { x: 856, y: 0 } }],
  connections: [],
}
const [pay] = board.incomeFlows, [rent] = board.expenseFlows, [rest] = board.expenseGroups, [fund] = board.savingFlows
const found = analyze(board)
const fix = found.solutions[0]
// what's left of the pay with only the cards that have arrived by each step (none yet: null)
const sharesAt = (step: number) => incomeShares({ ...board, expenseFlows: step >= 2 ? [rent] : [], expenseGroups: step >= 3 ? [rest] : [], savingFlows: step >= 4 ? [fund] : [] }, PAY)

// Said in as few words as possible; the numbers are on the cards.
const STEPS = [
  { title: 'Name your system', text: 'One place for all your money.' },
  { title: 'Add your pay', text: 'Everything else has to fit inside it.' },
  { title: 'Add your bills', text: 'Each one links to the pay that covers it.' },
  { title: 'Group the small stuff', text: 'Groceries, phone, gym. All on one card.' },
  { title: 'Set savings aside', text: 'Your goals get a line of their own.' },
  { title: 'Run it', text: 'Watch every dollar go where it goes.' },
  { title: 'Get a fix', text: 'Save a little less, and it all fits. See it before you change a thing.' },
]
const RUNS = 5, LAST = 6
const RESULT = { title: 'See what’s off', text: 'The bills fit. The savings plan is a little too big.' }

const WIDTH = 1336, HEIGHT = 1320, WIDER = 1896 // the last: once the suggested copy is there
const LINKS = [
  { step: 1, d: 'M 368 284 V 364', color: '#EAB308' },
  // all from the same point on the pay, to the middle of each card
  { step: 2, d: 'M 736 604 H 856', color: '#EF4444' },
  { step: 3, d: 'M 736 604 C 806 604, 786 1072, 856 1072', color: '#EF4444' },
  { step: 4, d: 'M 736 604 C 806 604, 786 192, 856 192', color: '#3B82F6' },
]
// what a small screen looks at on each step (a tablet sees the whole of it from the third)
const LOOK = [[368, 244], [368, 604], [1096, 604], [1096, 1072], [1096, 192], [WIDTH / 2, HEIGHT / 2], [1376, 192]]

const Piece = ({ x, y, children }: { x: number; y: number; children: ReactNode }) => (
  <div className='absolute transition-[opacity,scale] duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] starting:scale-95 starting:opacity-0 motion-reduce:transition-none' style={{ left: x, top: y }}>{children}</div>
)

// Sterling is on the dark card, following along: he watches the board, hops as each card arrives, thinks through the
// run, and has something to say about how it ends.
export default function Simulation() {
  const section = useRef<HTMLElement>(null)
  const on = useOnScreen(section)
  const [size, setSize] = useState({ w: 1440, h: 800, wide: true })
  const [step, setStep] = useState(0)
  const [ran, setRan] = useState(false) // the run on the run step has finished

  useEffect(() => {
    const el = section.current
    if (!el) return
    const resized = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight, wide: matchMedia('(min-width: 64.0625rem)').matches }))
    resized.observe(el)
    return () => resized.disconnect()
  }, [])

  useEffect(() => {
    if (step !== RUNS || ran) return
    const t = setTimeout(() => setRan(true), RUN)
    return () => clearTimeout(t)
  }, [step, ran])

  const sterling = useRef<SterlingHandle>(null)
  const told = useRef('0') // the last moment he reacted to
  useEffect(() => {
    const moment = step === RUNS ? (ran ? 'result' : 'run') : `${step}`
    if (told.current === moment) return
    told.current = moment
    if (moment === 'result') sterling.current?.play('surprise')
    else if (step === LAST) sterling.current?.play('dance') // not the flip: it goes higher than the card
    else if (step > 0 && step < RUNS) sterling.current?.play('hop')
    else sterling.current?.rest() // starting over, or about to think
  }, [step, ran])

  const go = (to: number) => { setRan(false); setStep(to) }

  const running = step === RUNS && !ran
  const words = step === RUNS && ran ? RESULT : STEPS[step]
  const { w, h, wide } = size
  const phone = w < 640
  const across = step === LAST ? WIDER : WIDTH
  // Always in the middle of the section, as big as fits without reaching the dark card, even once the suggested copy
  // has joined (on a small screen, between that card and the title). A phone looks at one card at a time.
  const beside = wide ? 32 + Math.min(320, w * 0.2) + 16 : 16 // kept clear on each side
  const near = phone ? step < RUNS : !wide && step < 2 // looking at one card: a tablet only until there are more than two
  const head = phone ? 120 : 100, foot = phone ? 236 : 170 // on a small screen: what the title and the dark card take
  const tall = wide ? (h - 108) / HEIGHT : (h - head - foot) / HEIGHT
  const scale = near ? SCALE : phone && step === LAST ? (w - 24) / 1080 : phone ? Math.min(tall, (w - 24) / WIDTH) : Math.min(SCALE, tall, (w - 2 * beside) / WIDER)
  const [mx, my] = near || phone ? LOOK[step] : [across / 2, HEIGHT / 2]
  const x = w / 2 - mx * scale
  const y = (wide ? (h + 60) / 2 : (head + h - foot) / 2) - my * scale

  return (
    <section ref={section} id='how' aria-labelledby='simulation' className='relative h-[76svh] min-h-[37rem] sm:max-[64.0625rem]:min-h-[44rem] overflow-hidden bg-[#E6F5FB] bg-[radial-gradient(rgba(8,115,160,0.28)_1px,transparent_1.2px)] bg-center bg-size-[24px_24px]'>
      {/* on a phone the board is seen close up, so it fades out before it reaches the title, and behind the dark card */}
      <div className='absolute inset-0 max-sm:[mask-image:linear-gradient(transparent_100px,black_132px,black_calc(100%-80px),transparent_calc(100%-40px))]'>
      <div inert className='absolute left-0 top-0 origin-top-left text-black transition-transform duration-700 ease-[cubic-bezier(0.77,0,0.175,1)] motion-reduce:transition-none' style={{ width: WIDTH, height: HEIGHT, transform: `translate(${x}px, ${y}px) scale(${scale})` }}>
        {on && <>
        <svg aria-hidden className='absolute inset-0 h-full w-full overflow-visible' fill='none' strokeLinecap='round'>
          {LINKS.map(l => (
            <g key={l.d} stroke={l.color}>
              <path d={l.d} pathLength={1} strokeDasharray={1} strokeWidth={4} className='transition-[stroke-dashoffset] delay-300 duration-700 ease-out motion-reduce:transition-none' style={{ strokeDashoffset: step >= l.step ? 0 : 1.02 }} opacity={step >= l.step ? 1 : 0} />
              {step >= RUNS && <path d={l.d} strokeWidth={15} strokeDasharray='0 34' className='sim-money' />}
            </g>
          ))}
        </svg>
        <div className={`absolute left-[176px] top-[204px] origin-bottom scale-[1.35] transition-opacity duration-300 ${phone && step > 0 && step < RUNS ? 'opacity-0' : ''}`}><JumpstartKey systemName='My money' connectedCount={step > 0 ? 1 : 0} /></div>
        {step >= 1 && <Piece {...pay.position}><IncomeFlowCard source={pay.source} payAmount={pay.payAmount} frequency={pay.frequency} shaped={step >= 2} shares={sharesAt(step) ?? undefined} /></Piece>}
        {step >= 2 && <Piece {...rent.position}><ExpenseCard name={rent.name} amount={rent.amount} category='Housing' paidBy={pay.source} monthlyIncome={found.income} /></Piece>}
        {step >= 3 && <Piece {...rest.position}><ExpenseGroupCard name={rest.name} category={rest.category} items={rest.items} paidBy={pay.source} monthlyIncome={found.income} /></Piece>}
        {step >= 4 && <Piece {...fund.position}><SavingsCard name={fund.name} amount={fund.amount} fundedBy={pay.source} monthlyIncome={found.income} goal={fund.goal} /></Piece>}
        {step === LAST && fix && (
          <div className='transition-opacity duration-500 starting:opacity-0 motion-reduce:transition-none'>
            <SuggestedEdit board={board} solution={fix} monthlyIncome={found.income} incomeName={() => pay.source} />
          </div>
        )}
        </>}
      </div>
      </div>

      <div className='absolute left-6 top-6 sm:left-8 sm:top-8'>
      <div className='flex items-center gap-2 font-jetbrains-mono text-xs'>
        <span aria-hidden className='h-[15px] w-[15px]'>{on && <CheckerLoader mode={running ? 'diamond' : step >= RUNS ? 'snake' : 'plus'} />}</span>
        <span aria-hidden className='ml-1 text-gray-500'>{running ? 'Analyzing...' : step >= RUNS ? 'Ready' : 'Thinking...'}</span>
        <span aria-hidden className='relative flex h-1.5 w-1.5'>
          <span className={`absolute inline-flex h-full w-full ${on ? 'animate-ping' : ''} rounded-full opacity-60 motion-reduce:hidden ${step < RUNS ? 'bg-mygold' : 'bg-black'}`} />
          <span className={`relative inline-flex h-1.5 w-1.5 rounded-full ${step < RUNS ? 'bg-mygold' : 'bg-black'}`} />
        </span>
        <p className='text-black'>Flow Simulation</p>
      </div>
      <h2 id='simulation' className='mt-3 font-outfit text-3xl font-medium leading-none tracking-[-0.05em] text-[#08213D] lg:text-[2.75rem]'>How it works</h2>
      </div>

      {/* the card, bottom right (all along the bottom on a small screen) */}
      <CutCard className='absolute inset-x-4 bottom-4 min-h-[12.5rem] sm:inset-x-8 sm:bottom-8 sm:min-h-0 min-[64.0625rem]:left-auto min-[64.0625rem]:right-8 min-[64.0625rem]:min-h-[max(66%,26rem)] min-[64.0625rem]:w-[20vw] min-[64.0625rem]:max-w-[20rem]'>
        <div className='flex flex-col p-5 sm:max-[64.0625rem]:flex-row sm:max-[64.0625rem]:items-center sm:max-[64.0625rem]:gap-6 xl:p-6'>
          <p className='font-geist-mono text-xs text-[#9CC5FF]'>{step + 1} / {STEPS.length}</p>
          {/* in the card's empty half on a big screen; small, beside the count, on the others */}
          <div aria-hidden className='shrink-0 max-sm:absolute max-sm:right-5 max-sm:top-4 min-[64.0625rem]:mx-auto min-[64.0625rem]:mt-auto' style={{ width: wide ? 104 : 44, height: wide ? 104 : 44 }}>
            {on && <Sterling ref={sterling} size={wide ? 104 : 44} gaze={wide ? 'left' : undefined} thinking={running} />}
          </div>
          <div key={words.title} aria-live='polite' className='mt-3 transition-[opacity,translate] duration-400 max-sm:pb-4 sm:max-[64.0625rem]:mt-0 sm:max-[64.0625rem]:flex-1 ease-out starting:translate-y-2 starting:opacity-0 motion-reduce:transition-none min-[64.0625rem]:mt-auto'>
            <h3 className='text-balance font-sans text-2xl font-medium leading-[1.08] tracking-[-0.03em] xl:text-[2rem]'>{words.title}</h3>
            <p className='mt-2 text-pretty font-geist-mono text-[13px] leading-relaxed min-[64.0625rem]:mt-3 min-[64.0625rem]:text-xs text-white/75 xl:text-[13px]'>{words.text}</p>
          </div>
          <button type='button' onClick={() => go((step + 1) % STEPS.length)} className='w-full shrink-0 cursor-pointer bg-white py-3 max-sm:mt-auto sm:max-[64.0625rem]:w-44 font-geist-mono text-sm text-[#08213D] transition-[transform,background-color] duration-150 hover:bg-[#9CC5FF] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white min-[64.0625rem]:mt-8'>{step < LAST ? 'Next step' : 'Start over'}</button>
        </div>
      </CutCard>

      <p className='absolute bottom-8 left-8 max-w-[13rem] font-jetbrains-mono text-[13px] leading-relaxed text-[#08213D]/75 max-[64.0625rem]:hidden'>Add what comes in and goes out, connect it, and run your system.</p>
    </section>
  )
}
