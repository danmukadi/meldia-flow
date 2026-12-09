'use client'

import { useEffect, useRef, useState } from 'react'
import ExpenseCard from '@/components/app/expense-card/ExpenseCard'
import IncomeFlowCard from '@/components/app/income-card/IncomeFlowCard'

// The app's own income card with its expense card overlapping the lower right corner, joined by a red
// link like the app's. Drawn at the cards' real size and scaled down to fit the room it's given.
// It's a picture here: nothing in it can be clicked.

const WIDTH = 900
const HEIGHT = 700
const RED = '#ef4444'

export default function IncomeExpensePair() {
  const box = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0.5)

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setScale(Math.min(1, entry.contentRect.width / WIDTH)))
    if (box.current) observer.observe(box.current)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={box} className='w-full' style={{ height: HEIGHT * scale }}>
      <div className='pointer-events-none relative select-none text-black' style={{ width: WIDTH, height: HEIGHT, transform: `scale(${scale})`, transformOrigin: '0 0' }}>
        {/* isolate: keeps the card's own layers (its corner buttons) inside it, so the expense covers them */}
        <div className='absolute left-0 top-0 isolate'>
          <IncomeFlowCard source='Meldia LLC' payAmount={4800} frequency='monthly' />
        </div>
        {/* on top, overlapping the income */}
        <div className='absolute left-[26rem] top-[23.75rem] isolate rounded-xl shadow-[0_18px_44px_rgba(0,0,0,0.22)]'>
          <ExpenseCard name='Rent' amount={1450} paidBy='Meldia LLC' monthlyIncome={4800} />
        </div>
        {/* the link: out of the income's right side and down into the expense */}
        <svg className='absolute inset-0 h-full w-full overflow-visible' aria-hidden='true'>
          <path d='M 736 240 C 840 240, 800 300, 800 380' fill='none' stroke={RED} strokeWidth={3} strokeLinecap='round' style={{ filter: `drop-shadow(0 0 6px ${RED}99)` }} />
        </svg>
      </div>
    </div>
  )
}
