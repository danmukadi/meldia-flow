'use client'

import { useEffect, useState } from 'react'
import ExpenseCard from '@/components/app/expense-card/ExpenseCard'
import ExpenseGroupCard from '@/components/app/expense-card/ExpenseGroupCard'
import SavingsCard from '@/components/app/savings-card/SavingsCard'
import ScaledPicture from '../ScaledPicture'

// One of the app's cards at a time: it fades out and the next fades in, every few seconds (a savings, an
// expense, a list of subscriptions). Only the one on show is drawn. With reduced motion it stays put.

const SHOW_MS = 4000 // how long each card stays
const FADE_MS = 500 // and how long it takes to fade

const SUBSCRIPTIONS = [
  { name: 'Phone', amount: 55 },
  { name: 'Gym', amount: 30 },
  { name: 'Streaming', amount: 17 },
  { name: 'Apps', amount: 8 },
]

const CARDS = [
  <SavingsCard key='savings' name='Emergency fund' amount={200} fundedBy='Your paycheck' monthlyIncome={3800} />,
  <ExpenseCard key='expense' name='Rent' amount={1950} category='Housing' paidBy='Your paycheck' monthlyIncome={3800} />,
  <ExpenseGroupCard key='group' name='Subscriptions' items={SUBSCRIPTIONS} paidBy='Your paycheck' monthlyIncome={3800} />,
]

export default function RotatingCard() {
  const [index, setIndex] = useState(0)
  const [shown, setShown] = useState(true)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let swap: ReturnType<typeof setTimeout>
    const timer = setInterval(() => {
      setShown(false) // fade out, change, fade in
      swap = setTimeout(() => {
        setIndex(i => (i + 1) % CARDS.length)
        setShown(true)
      }, FADE_MS)
    }, SHOW_MS)
    return () => {
      clearInterval(timer)
      clearTimeout(swap)
    }
  }, [])

  return (
    // as tall as the tallest card, so nothing around it moves when they change
    <ScaledPicture width={480} height={496}>
      <div className={`flex h-full items-center transition-opacity ${shown ? 'opacity-100' : 'opacity-0'}`} style={{ transitionDuration: `${FADE_MS}ms` }}>
        {CARDS[index]}
      </div>
    </ScaledPicture>
  )
}
