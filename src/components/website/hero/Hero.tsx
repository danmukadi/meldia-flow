import type { CSSProperties } from 'react'
import Link from 'next/link'
import Sterling from '@/components/app/Sterling'
import IncomeFlowCard from '@/components/app/income-card/IncomeFlowCard'
import HeroNav from './HeroNav'
import HeroFlow from './HeroFlow'
import FitToRoom from '../visual/FitToRoom'
import FunnelBoard from '../visual/FunnelBoard'
import { HEIGHT as BOARD_HEIGHT, WIDTH as BOARD_WIDTH } from '../visual/boardLayout'

// The homepage hero, on a black page with a fine grain over it: the navbar, two lines running top
// to bottom at the page's margins (the same edges as the navbar's content), the words on the left
// at the top left and the 3D board with its pieces on the right.
//
// (HeroFlow.tsx, the system whose gold dot connects by itself to a node, and HeroText.tsx, the words
// for a white page, are set aside.)

// A fine grain over everything (a small noise picture, tiled). The grays are chosen to show up on black.
const NOISE = `url("data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>",
)}")`
const PAGE = { '--board-bg': '#000000' } as CSSProperties // what the pieces' hidden-line fills match

// The 3D board on the right (set to true to bring it back).
const SHOW_BOARD = false

// how big the components under the words are, against their real size
const CARD_SCALE = 0.6

const EDGE = 160 // 10rem: the page's side margin (the content is 75rem wide at most, centred)
const INSET = 32 // the gap between a line and what's beside it
const TEXT_WIDTH = 448 // 28rem

// where the margin lines are, from the sides of the window (they line up with the navbar's content)
const FROM_SIDE = 'calc(50% - min(37.5rem, 50vw - 10rem))'

const FACTS = ['No sign-up to start', 'No bank linking', 'Nothing kept unless you sign up']

export default function Hero() {
  return (
    <div className='relative min-h-screen overflow-x-hidden bg-black' style={PAGE}>
      <HeroNav />
      {/* the line that closes off the navbar, end to end */}
      <div className='absolute inset-x-0 top-[4.5rem] h-px bg-gray-600' />

      {/* the lines at the margins, end to end */}
      <div className='absolute inset-y-0 w-px bg-gray-600' style={{ left: FROM_SIDE }} />
      <div className='absolute inset-y-0 w-px bg-gray-600' style={{ right: FROM_SIDE }} />

      {/* The content, between the two lines: the words at the top left, and under them, running left
          to right, the system's components (the income first) */}
      <div className='relative pb-24' style={{ marginLeft: `calc(${FROM_SIDE} + ${INSET}px)`, marginRight: `calc(${FROM_SIDE} + ${INSET}px)` }}>
        {/* on top: a system whose gold dot connects by itself to a node below it (not to anything under it) */}
        <HeroFlow />

      <div className='pt-6' style={{ width: TEXT_WIDTH }}>
        <p className='inline-flex items-center gap-2 rounded-full border border-gray-600 bg-gray-900 px-3 py-1 text-sm font-outfit text-gray-300'>
          <span className='h-1.5 w-1.5 rounded-full bg-mygold' />
          Free to try
        </p>

        <h1 className='mt-5 text-5xl font-outfit leading-[1.05] tracking-tight text-gray-200'>
          Find out{' '}
          <span className='underline decoration-mygold decoration-4 underline-offset-8'>why</span>
          {' '}you can’t get ahead.
          {/* Sterling, at the end of the title */}
          <span className='ml-3 inline-block align-middle'>
            <Sterling size={40} />
          </span>
        </h1>

        <p className='mt-5 text-lg font-light font-outfit leading-relaxed text-gray-400'>
          Turn “I just put money here” into a clear flowchart of your cash flow, and find the leaks you didn’t know you had.
        </p>

        <div className='mt-7 flex flex-wrap items-center gap-3'>
          <Link
            href='/app'
            className='flex items-center gap-2 rounded-full border border-gray-200 bg-gray-200 px-6 py-3 text-base font-outfit text-black transition-all duration-300 hover:border-yellow-400 hover:bg-black hover:text-yellow-100 hover:shadow-[0_0_16px_rgba(250,204,21,0.6),0_0_36px_rgba(250,204,21,0.3),inset_0_0_14px_rgba(250,204,21,0.22)] hover:[text-shadow:0_0_10px_rgba(250,204,21,0.9)]'
          >
            Map your flow, free
            <i className='bx bx-right-arrow-alt text-xl'></i>
          </Link>
          <a
            href='#how'
            className='rounded-full border border-gray-500 px-6 py-3 text-base font-outfit text-gray-300 transition-colors hover:border-gray-200 hover:text-white'
          >
            See how it works
          </a>
        </div>

        <ul className='mt-8 flex flex-col gap-2'>
          {FACTS.map(fact => (
            <li key={fact} className='flex items-center gap-2 text-sm font-light font-outfit text-gray-400'>
              <i className='bx bx-check text-lg text-gray-500'></i>
              {fact}
            </li>
          ))}
        </ul>
      </div>

        {/* under the words, left to right: the income first */}
        <div className='pointer-events-none mt-14 flex select-none items-start gap-8'>
          {/* the card at 60% of its real size (736 x 480) */}
          <div style={{ width: 736 * CARD_SCALE, height: 480 * CARD_SCALE }}>
            <div style={{ width: 736, height: 480, transformOrigin: '0 0', transform: `scale(${CARD_SCALE})` }}>
              <IncomeFlowCard source='Your paycheck' payAmount={4800} frequency='monthly' />
            </div>
          </div>
        </div>
      </div>

      {SHOW_BOARD && (
        <>
        {/* The 3D board with its pieces, on the right */}
        <div className='absolute top-1/2 -translate-y-1/2 pt-[4.5rem]' style={{ right: `calc(${FROM_SIDE} + ${INSET}px)` }}>
          <FitToRoom width={BOARD_WIDTH} height={BOARD_HEIGHT} minScale={0.15} leftReserve={EDGE + INSET + TEXT_WIDTH + INSET} rightReserve={EDGE + INSET}>
            <FunnelBoard line='#6b7280' />
          </FitToRoom>
        </div>
        </>
      )}

      {/* the grain, over everything */}
      <div className='pointer-events-none absolute inset-0 z-[5000] opacity-[0.16] mix-blend-screen' style={{ backgroundImage: NOISE, backgroundSize: '220px 220px' }} aria-hidden='true' />
    </div>
  )
}
