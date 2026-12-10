'use client'

import { useEffect, useRef, useState } from 'react'
import ExpenseCard from '@/components/app/expense-card/ExpenseCard'
import ExpenseGroupCard from '@/components/app/expense-card/ExpenseGroupCard'
import IncomeFlowCard from '@/components/app/income-card/IncomeFlowCard'
import JumpstartKey from '@/components/app/JumpstartKey'
import SavingsCard from '@/components/app/savings-card/SavingsCard'

// A whole system made of the app's own cards, for the hero: the system over the income in the centre,
// two savings on the left, and on the right an expense and a list of subscriptions, linked in each card's
// colour. Drawn at the cards' real size and scaled to fit the width it's given; it's a picture, nothing
// can be clicked. Dummy numbers.

const WIDTH = 1920
const HEIGHT = 920
const GOLD = '#facc15'
const BLUE = '#3b82f6'
const RED = '#ef4444'

const LINKS = [
  { d: 'M 960 70 V 170', color: GOLD, delay: 950 }, // system to income
  { d: 'M 600 340 C 536 340, 536 232, 470 232', color: BLUE, delay: 1450 },
  { d: 'M 600 460 C 536 460, 536 672, 470 672', color: BLUE, delay: 1450 },
  { d: 'M 1320 340 C 1384 340, 1384 200, 1450 200', color: RED, delay: 1450 },
  { d: 'M 1320 460 C 1384 460, 1384 664, 1450 664', color: RED, delay: 1450 },
]

const SUBSCRIPTIONS = [
  { name: 'Phone', amount: 60 },
  { name: 'Gym', amount: 40 },
  { name: 'Streaming', amount: 15.99 },
  { name: 'Music', amount: 11.99 },
  { name: 'Cloud storage', amount: 2.99 },
]

export default function HeroBoard() {
  const box = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0.5)

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setScale(Math.min(1, entry.contentRect.width / WIDTH)))
    if (box.current) observer.observe(box.current)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={box} className='w-full' style={{ height: HEIGHT * scale }}>
      <div className='mx-auto' style={{ width: WIDTH * scale }}>
        <div className='pointer-events-none relative select-none text-left text-black' style={{ width: WIDTH, height: HEIGHT, transform: `scale(${scale})`, transformOrigin: '0 0' }}>
          {/* the links, under the cards */}
          <svg className='absolute inset-0 h-full w-full overflow-visible' aria-hidden='true'>
            {LINKS.map(link => (
              <path key={link.d} d={link.d} pathLength={1} className='load-draw' fill='none' stroke={link.color} strokeWidth={4} strokeLinecap='round' style={{ filter: `drop-shadow(0 0 6px ${link.color}99)`, animationDelay: `${link.delay}ms` }} />
            ))}
          </svg>

          {/* the centre: the system over the income (isolate keeps each card's own layers inside it) */}
          <div className='load-rise absolute left-[768px] top-0 isolate' style={{ animationDelay: '750ms' }}>
            <JumpstartKey systemName='My money' connectedCount={1} />
          </div>
          <div className='load-rise absolute left-[592px] top-[160px] isolate' style={{ animationDelay: '1200ms' }}>
            <IncomeFlowCard source='Meldia LLC' payAmount={4800} frequency='monthly' />
          </div>

          {/* left: the savings */}
          <div className='load-rise absolute left-0 top-[40px] isolate' style={{ animationDelay: '1800ms' }}>
            <SavingsCard name='Emergency fund' amount={400} fundedBy='Meldia LLC' monthlyIncome={4800} />
          </div>
          <div className='load-rise absolute left-0 top-[480px] isolate' style={{ animationDelay: '1950ms' }}>
            <SavingsCard name='Vacation' purpose='Goal' amount={150} goal={2000} fundedBy='Meldia LLC' monthlyIncome={4800} />
          </div>

          {/* right: an expense, and the subscriptions in one list */}
          <div className='load-rise absolute left-[1440px] top-[40px] isolate' style={{ animationDelay: '1800ms' }}>
            <ExpenseCard name='Rent' amount={1450} category='Housing' paidBy='Meldia LLC' monthlyIncome={4800} />
          </div>
          <div className='load-rise absolute left-[1440px] top-[416px] isolate' style={{ animationDelay: '1950ms' }}>
            <ExpenseGroupCard name='Subscriptions' items={SUBSCRIPTIONS} paidBy='Meldia LLC' monthlyIncome={4800} />
          </div>
        </div>
      </div>
    </div>
  )
}
