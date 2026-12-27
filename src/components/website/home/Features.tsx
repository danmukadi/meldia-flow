'use client'

import { useRef, type ReactNode } from 'react'
import CheckerLoader from '@/components/app/CheckerLoader'
import ExpenseCard from '@/components/app/expense-card/ExpenseCard'
import ScaledPicture from '@/components/website/ScaledPicture'
import ConnectPreview from '@/components/website/sections/ConnectPreview'
import VerdictPreview from '@/components/website/sections/VerdictPreview'
import { cut } from './CutCard'
import { useOnScreen } from './OnScreen'

// The features, on white, as four equal parts: two across and two down. The title is top left, and the other three are
// the features, each a dotted card with cut corners like the hero's panel, in a colour of its own. The words and
// pictures are the earlier homepage's. One column on smaller screens.

// The suggested copy on its own, marked the way the app marks it (board/SuggestedEdit.tsx). Dummy numbers.
const Suggested = () => (
  <ScaledPicture width={510} height={400}>
    <span className='absolute left-[15px] top-0 rounded-full bg-green-500 px-4 py-1.5 font-jetbrains-mono text-xl text-white'>Suggested</span>
    <div className='absolute left-[15px] top-14 isolate rounded-xl shadow-[0_0_32px_6px_rgba(34,197,94,0.3)] ring-4 ring-green-500'>
      <ExpenseCard name='Eating out' amount={480} category='Food' paidBy='Paycheck' monthlyIncome={4800} />
    </div>
  </ScaledPicture>
)

const FEATURES: { title: string; text: string; picture: ReactNode; colour: string; dots: string }[] = [
  { title: 'Connect your money', text: 'Add income, bills and savings as cards, link them, and arrange them the way that makes sense to you.', picture: <div className='mx-auto w-full max-w-[13.5rem]'><ConnectPreview /></div>, colour: '#D6ECFF', dots: 'rgba(6,90,160,0.22)' },
  { title: 'Results in plain words', text: 'Run your system and see what adds up, what doesn’t, and what takes the most from your income.', picture: <VerdictPreview />, colour: '#CFF0E0', dots: 'rgba(11,107,79,0.24)' },
  { title: 'Try a fix first', text: 'Pick a suggested change, see it on your board, and what it would improve and cost.', picture: <Suggested />, colour: '#FDF1C9', dots: 'rgba(120,90,0,0.2)' },
]

export default function Features() {
  const section = useRef<HTMLElement>(null)
  const on = useOnScreen(section)
  return (
    <section ref={section} id='features' aria-labelledby='features-title' className='bg-white px-4 py-16 text-[#08213D] sm:px-8 lg:py-32'>
      <div className='mx-auto grid max-w-[80rem] gap-4 lg:auto-rows-fr lg:grid-cols-2 lg:gap-6'>
        <div className='flex flex-col justify-center px-2 pb-6 sm:px-0 lg:p-10'>
          {/* set like the app's Command Center, as in the two sections above */}
          <div className='flex items-center gap-2 font-jetbrains-mono text-xs'>
            <span aria-hidden className='h-[15px] w-[15px]'>{on && <CheckerLoader />}</span>
            <span aria-hidden className='ml-1 text-gray-500'>Ready</span>
            <span aria-hidden className='relative flex h-1.5 w-1.5'>
              <span className={`absolute inline-flex h-full w-full rounded-full bg-black opacity-60 motion-reduce:hidden ${on ? 'animate-ping' : ''}`} />
              <span className='relative inline-flex h-1.5 w-1.5 rounded-full bg-black' />
            </span>
            <p className='text-black'>Features</p>
          </div>
          <h2 id='features-title' className='mt-4 max-w-[9em] text-balance font-outfit text-[clamp(2.25rem,4.4vw,4rem)] font-medium leading-[0.95] tracking-[-0.055em]'>Everything on one board</h2>
          <p className='mt-5 max-w-[26rem] text-pretty font-jetbrains-mono text-sm leading-relaxed text-[#08213D]/75'>The cards, links and results you use to map your money and find what doesn’t add up.</p>
        </div>

        {FEATURES.map(f => (
          <article
            key={f.title}
            className='flex flex-col-reverse justify-end gap-6 bg-center p-6 sm:p-8 md:flex-row md:items-center lg:min-h-[26rem] lg:flex-col-reverse lg:items-stretch lg:gap-8 xl:flex-row xl:items-center xl:gap-6'
            style={{ clipPath: cut('1.5rem'), backgroundColor: f.colour, backgroundImage: `radial-gradient(${f.dots} 1px, transparent 1.2px)`, backgroundSize: '12px 12px' }}
          >
            <div className='md:w-[15rem] md:shrink-0 lg:w-auto xl:w-[13.5rem]'>
              <h3 className='text-balance font-outfit text-3xl font-medium leading-none tracking-[-0.045em]'>{f.title}</h3>
              <p className='mt-3 text-pretty font-jetbrains-mono text-[13px] leading-relaxed text-[#08213D]/80'>{f.text}</p>
            </div>
            <div inert className='flex min-w-0 lg:min-h-[19.75rem] flex-1 items-center justify-center'>{on && f.picture}</div>
          </article>
        ))}
      </div>
    </section>
  )
}
