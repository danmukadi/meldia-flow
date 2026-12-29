'use client'

import { useEffect, useRef, useState } from 'react'
import ExpenseCard from '@/components/app/expense-card/ExpenseCard'
import IncomeFlowCard from '@/components/app/income-card/IncomeFlowCard'
import JumpstartKey from '@/components/app/JumpstartKey'

// A small connected system made of the app's own cards: the system on top, an income under it, and three
// expenses under that (two side by side, the third below them), linked like in the app. Drawn at the
// cards' real size and scaled down to fit; it's a picture, nothing can be clicked.

const WIDTH = 1000
const HEIGHT = 1460
const MAX_HEIGHT = 680 // px on screen, so it doesn't make its cell much taller
const GOLD = '#facc15'
const RED = '#ef4444'

const LINKS = [
  { d: 'M 500 70 V 170', color: GOLD }, // system to income
  { d: 'M 440 630 C 440 710, 240 690, 240 770', color: RED },
  { d: 'M 560 630 C 560 710, 760 690, 760 770', color: RED },
  { d: 'M 500 630 V 1150', color: RED }, // down the gap to the third
]

const LEFT = (4800 - 1450 - 420 - 331) / 4800

export default function ConnectPreview() {
  const box = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0.4)

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setScale(Math.min(1, entry.contentRect.width / WIDTH, MAX_HEIGHT / HEIGHT)))
    if (box.current) observer.observe(box.current)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={box} className='w-full' style={{ height: HEIGHT * scale }}>
      {/* as wide as the scaled picture, so it sits in the centre */}
      <div className='mx-auto' style={{ width: WIDTH * scale }}>
        <div className='pointer-events-none relative select-none text-black' style={{ width: WIDTH, height: HEIGHT, transform: `scale(${scale})`, transformOrigin: '0 0' }}>
          {/* the links, under the cards */}
          <svg className='absolute inset-0 h-full w-full overflow-visible' aria-hidden='true'>
            {LINKS.map(link => (
              <path key={link.d} d={link.d} fill='none' stroke={link.color} strokeWidth={4} strokeLinecap='round' style={{ filter: `drop-shadow(0 0 6px ${link.color}99)` }} />
            ))}
          </svg>
          {/* isolate: keeps each card's own layers inside it */}
          <div className='absolute left-[308px] top-0 isolate'>
            <JumpstartKey systemName='My money' connectedCount={1} />
          </div>
          <div className='absolute left-[132px] top-[160px] isolate'>
            {/* what's left once the three bills below it are paid */}
            <IncomeFlowCard source='Meldia LLC' payAmount={4800} frequency='monthly' shares={[1, 1, LEFT, LEFT]} />
          </div>
          <div className='absolute left-0 top-[760px] isolate'>
            <ExpenseCard name='Rent' amount={1450} category='Housing' paidBy='Meldia LLC' monthlyIncome={4800} />
          </div>
          <div className='absolute left-[520px] top-[760px] isolate'>
            <ExpenseCard name='Groceries' amount={420} category='Food' paidBy='Meldia LLC' monthlyIncome={4800} />
          </div>
          <div className='absolute left-[260px] top-[1140px] isolate'>
            <ExpenseCard name='Student loans' amount={331} category='Debt' paidBy='Meldia LLC' monthlyIncome={4800} />
          </div>
        </div>
      </div>
    </div>
  )
}
