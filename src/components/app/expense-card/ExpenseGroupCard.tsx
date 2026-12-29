'use client'

import { useState } from 'react'
import { formatCurrency, monthlyExpense } from '@/lib/flow/money'
import { groupMonthlyTotal } from '@/lib/flow/stats'
import { groupSize } from '@/lib/flow/geometry'
import type { ExpenseCategory, ExpenseGroupItem } from '@/lib/flow/types'
import { CardTitle, CompactExpense, ShareNumber, SizeButton, takenOf } from './ExpenseParts'
import HeartbeatGrid from './HeartbeatGrid'
import AnimatedNumber from '../income-card/AnimatedNumber'
import CardButtons from './CardButtons'
import ConnectorOrb from '../income-card/ConnectorOrb'

// Expense group card: many small expenses in one card (app subscriptions,
// streaming, gym...), so a long list of little costs doesn't become a pile of
// separate cards. Basic starting point for design - same base styling as the
// other cards. Demo data for now.

const DEMO_ITEMS = [
  { name: 'Spotify', amount: 11.99 },
  { name: 'Netflix', amount: 15.49 },
  { name: 'iCloud', amount: 2.99 },
  { name: 'Gym', amount: 40 },
  { name: 'ChatGPT', amount: 20 },
  { name: 'YouTube Premium', amount: 13.99 },
  { name: 'Duolingo', amount: 6.99 },
  { name: 'Amazon Prime', amount: 139, frequency: 'yearly' as const }, // paid yearly, shown per month too
]

export default function ExpenseGroupCard({
  name = 'Subscriptions',
  category = 'Subscriptions',
  items = DEMO_ITEMS,
  paidBy = 'Northwind Heating and Coolant Co.',
  monthlyIncome = 2286.17, // the demo income card: $1,066.88 every 2 weeks, per 30 days
  editing = false,
  compact = false,
  onCompact,
  onEdit,
  onDelete,
  onConnectEnd,
}: {
  name?: string
  category?: ExpenseCategory // shown in the header, like the single expense card
  items?: ExpenseGroupItem[]
  paidBy?: string | null // the income that pays for it; null = "General income"
  // total monthly income for "% of income"; leave it out (no income) for "—"
  monthlyIncome?: number
  editing?: boolean // being filled in from the Command Center: buttons disabled
  // the small version (ExpenseParts.tsx). A card being filled in is always full size.
  compact?: boolean
  onCompact?: (compact: boolean) => void
  onEdit?: () => void
  onDelete?: () => void // after the second click (the first arms it)
  onConnectEnd?: (at: { x: number; y: number }) => void // connector orb released here
} = {}) {
  // Month or Annual view (starts on Month): the total, the item amounts and the
  // animation all follow it
  const [view, setView] = useState<'month' | 'year'>('month')
  const perView = (monthly: number) => (view === 'month' ? monthly : monthly * 12)
  // more than 5 items scroll; a chevron under the list hints at it until the
  // user reaches the bottom
  const [atBottom, setAtBottom] = useState(false)
  const scrolls = items.length > 5
  const monthlyOf = (item: ExpenseGroupItem) => monthlyExpense(item.amount, item.frequency ?? 'monthly')
  const total = groupMonthlyTotal({ items })
  const share = monthlyIncome ? (total / monthlyIncome) * 100 : null
  // bigger total = stronger pulse, as on a single expense
  const pulse = Math.min(1, Math.max(0.1, share !== null ? share / 60 : total / 2000))

  if (compact && !editing) return (
    <CompactExpense category={category} label={`${items.length} ${items.length === 1 ? 'expense' : 'expenses'}`} name={name || 'Expenses'} cost={perView(total)} view={view} share={share} intensity={pulse} beats={3} onExpand={onCompact && (() => onCompact(false))} onConnectEnd={onConnectEnd} />
  )

  return (
    <div className='card-grain relative flex flex-col bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 border-[0.5px] p-5 rounded-xl w-[30rem] shadow-sm dark:text-gray-200' style={{ height: groupSize({ items }).height }}>
      <div className='flex items-start gap-4 font-outfit'>
        <CardTitle category={category} label='Expenses' name={name} placeholder='Group name' editing={editing} />
        {/* the category, then the Month / Annual toggle */}
        <div className='flex shrink-0 items-center gap-4'>
          <p className='text-sm'>{category}</p>
          <button
            type='button'
            onClick={() => setView(view === 'month' ? 'year' : 'month')}
            className='bg-black dark:bg-gray-200 px-3 py-1 text-sm text-white cursor-pointer font-jetbrains-mono dark:text-black'
          >
            {view === 'month' ? 'Month' : 'Annual'}
          </button>
        </div>
      </div>

      {/* Total of everything in the group (animates when the view flips) */}
      <div className='mt-3 flex items-baseline gap-2'>
        <AnimatedNumber value={perView(total)} format={formatCurrency} className='font-sans-flex text-4xl font-medium tabular-nums tracking-tight' />
        <p className='font-outfit text-sm text-gray-500 dark:text-gray-400'>per {view}</p>
        {/* how much of the income it takes: the red part of the grid below */}
        <p className='ml-auto flex items-baseline gap-1.5 font-outfit text-sm text-gray-500 dark:text-gray-400'>
          <ShareNumber share={share} />
          of income
        </p>
      </div>

      {/* Paid by, and the switch to the compact card */}
      <div className='mt-2 flex items-center gap-3 font-outfit text-xs text-gray-500 dark:text-gray-400'>
        <span className='flex min-w-0 items-center gap-1.5'>
          <span className='h-1.5 w-1.5 shrink-0 rounded-full bg-green-500' />
          <span className='truncate'>Paid by {paidBy || 'General income'}</span>
        </span>
        {onCompact && <span className='ml-auto flex'><SizeButton disabled={editing} onClick={() => onCompact(true)}>Compact</SizeButton></span>}
      </div>

      {/* The items, as a small table styled like the Type / Count table in the
          grid's left sidebar */}
      {/* Shows the first 5 rows; with more, the rows scroll under the headings
          (scrollbar hidden; scroll with the wheel or trackpad). The headings sit outside
          what scrolls, so they need no background of their own over the card's grain. */}
      <div aria-hidden className='mt-4 flex justify-between border-b border-gray-200 pb-2 font-jetbrains-mono text-xs font-extralight text-gray-400 dark:border-gray-800 dark:text-gray-500'>
        <span>Item</span>
        <span>{view === 'month' ? 'Monthly' : 'Yearly'}</span>
      </div>
      <div
        className='relative max-h-36 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
        onScroll={(e) => {
          const el = e.currentTarget
          setAtBottom(el.scrollTop + el.clientHeight >= el.scrollHeight - 2)
        }}
      >
      <table className='w-full text-xs font-jetbrains-mono'>
        <thead className='sr-only'>
          <tr>
            <th>Item</th>
            <th>{view === 'month' ? 'Monthly' : 'Yearly'}</th>
          </tr>
        </thead>
        <tbody className='divide-y divide-gray-100 dark:divide-gray-800'>
          {items.map((item, i) => (
            <tr key={i}>
              <td className='py-1.5 font-extralight text-gray-600 dark:text-gray-300'>
                {item.name || <span className='text-gray-300 dark:text-gray-600'>Item</span>}
                {/* paid yearly: a small tag, since the amount shown is converted */}
                {item.frequency === 'yearly' && <span className='ml-1.5 text-[10px] text-gray-300 dark:text-gray-600'>yearly</span>}
              </td>
              <td className='py-1.5 text-right'>
                <AnimatedNumber value={perView(monthlyOf(item))} format={formatCurrency} className='font-sans-flex tabular-nums text-black dark:text-gray-200' />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
      {/* "there's more below": only with more than 5 items, hidden once scrolled to the end */}
      {scrolls && (
        <div className={`flex justify-center transition-opacity duration-200 ${atBottom ? 'opacity-0' : 'opacity-100'}`}>
          <i className='bx bx-chevron-down text-lg leading-none text-gray-400 dark:text-gray-500'></i>
        </div>
      )}

      {/* Heartbeat monitor along the bottom, the same as the single expense card
          (heartbeat on Month, the funnel-colored pulse on Annual) */}
      <div className='pointer-events-none mt-auto h-28 w-[85%]'>
        {/* three beats: many expenses in one card */}
        <HeartbeatGrid beats={3} mode={view} intensity={pulse} share={takenOf(share, total)} className='h-full w-full' />
      </div>

      {/* Edit, Delete, then the red connector dot, bottom right, stacked
          (same as the single expense card) */}
      <div className='absolute bottom-5 right-5 z-10 flex flex-col gap-2'>
        <CardButtons vertical disabled={editing} onEdit={onEdit} onDelete={onDelete} />
        <div className={editing ? 'opacity-40' : ''}>
          <ConnectorOrb tone='red' disabled={editing} onConnectEnd={onConnectEnd} />
        </div>
      </div>
    </div>
  )
}
