'use client'

import { useState } from 'react'
import CardButtons from './CardButtons'
import ConnectorOrb from '../income-card/ConnectorOrb'
import AnimatedNumber from '../income-card/AnimatedNumber'
import { formatCurrency, monthlyExpense, type ExpenseFrequency } from '@/lib/flow/money'
import type { ExpenseCategory } from '@/lib/flow/types'
import { CardTitle, CompactExpense, ShareNumber, SizeButton, takenOf } from './ExpenseParts'
import HeartbeatGrid from './HeartbeatGrid'

// Expense component card. Same base styling as the income card (white, thin
// gray border, rounded-xl).
//
// Visual: an 8-bit heartbeat monitor across the bottom of the card - a grid of
// faint squares with a glowing red trace sweeping across it, tail behind.

// name: what the expense is; amount: one payment; frequency: how often it's paid.
// Defaults are demo data for /app/test.
// paidBy: the income that pays for it (optional; without one it says "General income").
// monthlyIncome: total monthly income it's compared against for "% of income";
// leave it out (no income yet) and the share shows "—".
export default function ExpenseCard({
  name = 'Rent',
  amount = 1450,
  frequency = 'monthly',
  category = 'Housing',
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
  amount?: number
  frequency?: ExpenseFrequency
  category?: ExpenseCategory // shown in the header (where "Damages" was)
  paidBy?: string | null // null = not a specific income: shows "General income"
  monthlyIncome?: number
  // being filled in from the Command Center: typing cursor on the name,
  // buttons disabled
  editing?: boolean
  // the small version: no edit or delete, category, or who pays. A card being filled in is always full size.
  // Its sizes are EXPENSE_SIZE and EXPENSE_COMPACT_SIZE in lib/flow/constants.ts. Without onCompact there's no button (a picture of a card).
  compact?: boolean
  onCompact?: (compact: boolean) => void
  onEdit?: () => void
  onDelete?: () => void
  // the connector orb was dragged and released at this screen point
  onConnectEnd?: (at: { x: number; y: number }) => void
} = {}) {
  const share = monthlyIncome ? (monthlyExpense(amount, frequency) / monthlyIncome) * 100 : null
  // Pulse strength for the Annual animation: bigger expense = stronger pulse.
  // By share of income (60%+ = full strength), or by amount when there's no income.
  const pulse = Math.min(1, Math.max(0.1, share !== null ? share / 60 : monthlyExpense(amount, frequency) / 2000))
  // Month or Annual view of the amount (starts on Month)
  const [view, setView] = useState<'month' | 'year'>('month')
  const cost = monthlyExpense(amount, frequency) * (view === 'month' ? 1 : 12)

  if (compact && !editing) return (
    <CompactExpense category={category} label='Expense' name={name || 'Expense'} cost={cost} view={view} share={share} intensity={pulse} onExpand={onCompact && (() => onCompact(false))} onConnectEnd={onConnectEnd} />
  )

  return (
    <div className='card-grain relative flex flex-col bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 border-[0.5px] p-5 rounded-xl h-[20rem] w-[30rem] shadow-sm dark:text-gray-200'>
      <div className='flex items-start gap-4 font-outfit'>
        <CardTitle category={category} label='Expense' name={name} placeholder='Expense name' editing={editing} />

        {/* the category, how often it's charged, then the Month / Annual toggle */}
        <div className='flex shrink-0 items-center gap-4'>
          <div className='flex items-center gap-2'>
            <p className='text-sm'>{category}</p>
            {/* only when it isn't monthly: the amount already says "per month" */}
            {frequency === 'yearly' && (
              <>
                <div className='bg-black dark:bg-gray-200 h-1 w-1 rounded-full'></div>
                <p className='text-sm text-gray-500 dark:text-gray-400'>Every year</p>
              </>
            )}
          </div>
          <button
            type='button'
            onClick={() => setView(view === 'month' ? 'year' : 'month')}
            className='bg-black dark:bg-gray-200 px-3 py-1 text-sm text-white cursor-pointer font-jetbrains-mono dark:text-black'
          >
            {view === 'month' ? 'Month' : 'Annual'}
          </button>
        </div>
      </div>

      {/* Amount, big, per month or per year (flipped by the toggle above;
          the number animates up/down like the income card's) */}
      <div className='mt-3 flex items-baseline gap-2'>
        <AnimatedNumber
          value={cost}
          format={formatCurrency}
          className='font-sans-flex text-4xl font-medium tabular-nums tracking-tight'
        />
        <p className='font-outfit text-sm text-gray-500 dark:text-gray-400'>per {view}</p>
        {/* how much of the income it takes: the tinted part of the grid below */}
        <p className='ml-auto flex items-baseline gap-1.5 font-outfit text-sm text-gray-500 dark:text-gray-400'>
          <ShareNumber share={share} />
          of income
        </p>
      </div>
      {/* how it's actually paid, when that differs from the view */}
      {((frequency === 'yearly' && view === 'month') || (frequency === 'monthly' && view === 'year')) && (
        <p className='font-sans-flex text-xs tabular-nums text-gray-400 dark:text-gray-500'>
          {formatCurrency(amount)} paid {frequency}
        </p>
      )}

      {/* Paid by (optional) */}
      <div className='mt-3 flex items-center gap-3 font-outfit text-xs text-gray-500 dark:text-gray-400'>
        {/* no specific income = paid out of income in general */}
        <span className='flex min-w-0 items-center gap-1.5'>
          <span className='h-1.5 w-1.5 shrink-0 rounded-full bg-green-500' />
          <span className='truncate'>Paid by {paidBy || 'General income'}</span>
        </span>
        {onCompact && <span className='ml-auto flex'><SizeButton disabled={editing} onClick={() => onCompact(true)}>Compact</SizeButton></span>}
      </div>

      {/* Edit, Delete, then the red connector dot, bottom right, stacked */}
      <div className='absolute bottom-5 right-5 z-10 flex flex-col gap-2'>
        <CardButtons vertical disabled={editing} onEdit={onEdit} onDelete={onDelete} />
        <div className={editing ? 'opacity-40' : ''}>
          <ConnectorOrb tone='red' disabled={editing} onConnectEnd={onConnectEnd} />
        </div>
      </div>

      {/* Heartbeat monitor: along the bottom, inside the card's padding,
          leaving room on the right for the buttons */}
      <div className='pointer-events-none mt-auto h-28 w-[85%]'>
        {/* glow is drawn inside the canvas, around lit squares only */}
        <HeartbeatGrid mode={view} intensity={pulse} share={takenOf(share, amount)} className='h-full w-full' />
      </div>
    </div>
  )
}
