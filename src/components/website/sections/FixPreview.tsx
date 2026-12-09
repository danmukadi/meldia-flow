'use client'

import { useEffect, useRef, useState } from 'react'
import ExpenseCard from '@/components/app/expense-card/ExpenseCard'

// A suggested fix, shown as the app shows it on the grid (see board/SuggestedEdit): the card as it is,
// dimmed, a green arrow, and a copy with the change, marked "Suggested". Dummy numbers. Drawn at the
// cards' real size and scaled down to fit the room it's given; it's a picture, nothing can be clicked.

const WIDTH = 1090
const HEIGHT = 376 // a card (320) with room above for the "Suggested" tag and around for the glow

export default function FixPreview() {
  const box = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0.4)

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setScale(Math.min(1, entry.contentRect.width / WIDTH)))
    if (box.current) observer.observe(box.current)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={box} className='w-full' style={{ height: HEIGHT * scale }}>
      {/* as wide as the scaled picture, so it sits in the centre */}
      <div className='mx-auto' style={{ width: WIDTH * scale }}>
      <div className='pointer-events-none relative select-none text-black' style={{ width: WIDTH, height: HEIGHT, transform: `scale(${scale})`, transformOrigin: '0 0' }}>
        {/* the card as it is, dimmed */}
        <div className='absolute left-0 top-12 isolate'>
          <ExpenseCard name='Eating out' amount={640} category='Food' paidBy='Meldia LLC' monthlyIncome={4800} />
          <div className='absolute inset-0 z-[100] rounded-xl bg-white/70 dark:bg-black/55' />
        </div>

        {/* the arrow, then the suggested copy */}
        <div className='absolute left-[480px] top-12 flex h-80 w-[120px] items-center justify-center'>
          <i className='bx bx-right-arrow-alt text-5xl text-green-500'></i>
        </div>
        <div className='absolute left-[600px] top-12'>
          <span className='absolute -top-12 left-0 rounded-full bg-green-500 px-4 py-1.5 text-xl font-jetbrains-mono text-white'>Suggested</span>
          <div className='isolate rounded-xl ring-4 ring-green-500 shadow-[0_0_32px_6px_rgba(34,197,94,0.3)]'>
            <ExpenseCard name='Eating out' amount={480} category='Food' paidBy='Meldia LLC' monthlyIncome={4800} />
          </div>
        </div>
      </div>
      </div>
    </div>
  )
}
