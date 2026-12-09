'use client'

import { useState } from 'react'
import { formatCurrency, monthlyExpense } from '@/lib/flow/money'
import { groupMonthlyTotal } from '@/lib/flow/stats'
import type { ExpenseCategory, ExpenseGroupItem } from '@/lib/flow/types'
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

// Text cursor blink (hard on/off), shown after the name while editing.
const CARET_CSS = `
@keyframes group-caret { 50% { opacity: 0; } }
.group-caret { animation: group-caret 1s steps(1, end) infinite; }
`


export default function ExpenseGroupCard({
  name = 'Subscriptions',
  category = 'Subscriptions',
  items = DEMO_ITEMS,
  paidBy = 'Northwind Heating and Coolant Co.',
  monthlyIncome = 2286.17, // the demo income card: $1,066.88 every 2 weeks, per 30 days
  editing = false,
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

  return (
    <div className='card-grain relative flex flex-col bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 border-[0.5px] p-5 rounded-xl h-[31rem] w-[30rem] shadow-sm dark:text-gray-200'>
      <p className='text-xs font-light font-outfit text-red-500'>Expenses</p>
      <p className='flex h-7 items-center text-lg font-outfit'>
        {name ? <span className='whitespace-pre'>{name}</span> : !editing && <span className='text-gray-300 dark:text-gray-600'>Group name</span>}
        {editing && (
          <>
            <style>{CARET_CSS}</style>
            <span className='group-caret ml-0.5 h-5 w-[2px] bg-black dark:bg-gray-200' />
          </>
        )}
      </p>

      {/* Top right: red pinging dot, category, then the Month / Annual toggle */}
      <div className='absolute top-5 right-5 z-10 flex items-center gap-4 font-outfit'>
        <div className='flex items-center gap-2'>
          <span className='relative flex h-2 w-2'>
            <span className='absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-75'></span>
            <span className='relative inline-flex h-2 w-2 rounded-full bg-red-500'></span>
          </span>
          <p className='text-sm'>{category}</p>
        </div>
        <button
          type='button'
          onClick={() => setView(view === 'month' ? 'year' : 'month')}
          className='bg-black dark:bg-gray-200 px-3 py-1 text-sm text-white cursor-pointer font-jetbrains-mono dark:text-black'
        >
          {view === 'month' ? 'Month' : 'Annual'}
        </button>
      </div>

      {/* Total of everything in the group (animates when the view flips) */}
      <div className='mt-3 flex items-baseline gap-2'>
        <AnimatedNumber value={perView(total)} format={formatCurrency} className='font-sans-flex text-4xl font-medium tabular-nums tracking-tight' />
        <p className='font-outfit text-sm text-gray-500 dark:text-gray-400'>per {view}</p>
      </div>

      {/* Paid by · share of income (same quiet row as the single expense card) */}
      <div className='mt-2 flex items-center gap-3 font-outfit text-xs text-gray-500 dark:text-gray-400'>
        <span className='flex min-w-0 items-center gap-1.5'>
          <span className='h-1.5 w-1.5 shrink-0 rounded-full bg-green-500' />
          <span className='truncate'>Paid by {paidBy || 'General income'}</span>
        </span>
        <span className='h-1 w-1 shrink-0 rounded-full bg-gray-300 dark:bg-gray-700' />
        <span className='shrink-0'>
          {share === null ? (
            <span className='text-gray-300 dark:text-gray-600'>—</span>
          ) : (
            <span className='font-sans-flex font-medium tabular-nums text-black dark:text-gray-200'>{share.toFixed(0)}%</span>
          )}{' '}
          of income
        </span>
      </div>

      {/* The items, as a small table styled like the Type / Count table in the
          grid's left sidebar */}
      {/* Shows the first 5 rows; with more, the rows scroll under the header
          (scrollbar hidden; scroll with the wheel or trackpad) */}
      <div
        className='mt-4 max-h-[10.25rem] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
        onScroll={(e) => {
          const el = e.currentTarget
          setAtBottom(el.scrollTop + el.clientHeight >= el.scrollHeight - 2)
        }}
      >
      <table className='w-full text-xs font-jetbrains-mono'>
        <thead className='sticky top-0 bg-white dark:bg-gray-900'>
          <tr className='border-b border-gray-200 dark:border-gray-800 text-gray-400 dark:text-gray-500'>
            <th className='pb-2 text-left font-extralight'>Item</th>
            <th className='pb-2 text-right font-extralight'>{view === 'month' ? 'Monthly' : 'Yearly'}</th>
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
        <HeartbeatGrid beats={3} mode={view} className='h-full w-full' />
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
