'use client'

import { useId, useState } from 'react'
import { CardTitle, ShareNumber, SizeButton } from '../expense-card/ExpenseParts'
import SavingsOrb from './SavingsOrb'
import { formatCurrency, formatDollars, monthlySaving, type SavingsFrequency } from '@/lib/flow/money'
import type { SavingsPurpose } from '@/lib/flow/types'
import AnimatedNumber from '../income-card/AnimatedNumber'
import CardButtons from '../expense-card/CardButtons'
import ConnectorOrb from '../income-card/ConnectorOrb'

// How long until the goal, in words that are easy to picture.
const wait = (months: number) =>
  months < 24 ? `${months} month${months === 1 ? '' : 's'}` : `About ${months < 120 ? Math.round(months / 6) / 2 : Math.round(months / 12)} years`

// A thin strip of squares, `level` (0..1) of them lit: the orb, on the compact card.
function Strip({ level }: { level: number }) {
  const id = useId(), COLUMNS = 45
  const lit = level > 0 ? Math.max(1, Math.round(Math.min(1, level) * COLUMNS)) : 0
  return (
    <svg aria-hidden width='100%' height='18'>
      <pattern id={id} width='7' height='7' patternUnits='userSpaceOnUse'><rect width='4' height='4' className='fill-gray-500/15 dark:fill-gray-400/15' /></pattern>
      <rect x={lit * 7} width={(COLUMNS - lit) * 7} height='18' fill={`url(#${id})`} />
      <pattern id={`${id}lit`} width='7' height='7' patternUnits='userSpaceOnUse'><rect width='4' height='4' className='fill-blue' /></pattern>
      <rect width={lit * 7} height='18' fill={`url(#${id}lit)`} />
    </svg>
  )
}

// Savings component card. Same base styling as the income and expense cards
// (white, thin gray border, rounded-xl). Blue is Saving's color.
// Visual: a big round orb in the lower-right corner, partly off the card's edge, that fills with how much of the goal a
// year of saving covers (SavingsOrb.tsx). What's saved so far isn't asked, so that isn't progress. No goal: it fills with
// the share of income.
// name: what the saving is called; purpose: what it's for; frequency: how often
// money goes in. Defaults are demo data for /app/test.
export default function SavingsCard({
  name = 'Emergency fund',
  purpose = 'Emergency',
  amount = 250,
  frequency = 'monthly',
  monthlyIncome = 2286.17, // the demo income card: $1,066.88 every 2 weeks, per 30 days
  fundedBy = 'Northwind Heating and Coolant Co.',
  goal = 10000,
  editing = false,
  compact = false,
  onCompact,
  onEdit,
  onDelete,
  onConnectEnd,
}: {
  name?: string
  purpose?: SavingsPurpose
  amount?: number // one contribution, in dollars
  frequency?: SavingsFrequency // how often money goes in
  // total monthly income it's compared against for "% of income"; leave it out
  // (no income yet) and the share shows "—"
  monthlyIncome?: number
  fundedBy?: string | null // the income it comes from; null = "General income"
  goal?: number | null // target amount (optional); null = no goal
  editing?: boolean // being filled in from the Command Center: buttons disabled
  compact?: boolean // the small version; a card being filled in is always full size
  onCompact?: (compact: boolean) => void // without it there's no button (a picture of a card)
  onEdit?: () => void
  onDelete?: () => void // after the second click (the first arms it)
  // the connector orb was dragged and released at this screen point
  onConnectEnd?: (at: { x: number; y: number }) => void
} = {}) {
  // everything is shown per month: for savings a month is 4 weeks (weekly x 4, every 2 weeks x 2, yearly / 12)
  const monthly = monthlySaving(amount, frequency)
  const share = monthlyIncome ? (monthly / monthlyIncome) * 100 : null
  // months to reach the goal at this rate (no balance needed: goal / monthly)
  const monthsToGoal = goal && monthly > 0 ? Math.ceil(goal / monthly) : null
  // Month or Annual view (starts on Month)
  const [view, setView] = useState<'month' | 'year'>('month')
  const yearly = goal ? ((monthly * 12) / goal) * 100 : undefined // % of the goal a year covers
  const level = Math.min(1, (yearly ?? share ?? 0) / 100)

  if (compact && !editing) return (
    <div className='card-grain relative flex h-40 w-[22rem] flex-col rounded-xl border-[0.5px] border-gray-200 bg-white p-4 font-outfit shadow-sm dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200'>
      <div className='flex items-center gap-3'>
        <CardTitle tone='text-blue' category={purpose} label='Saving' name={name || 'Saving'} placeholder='' />
        <div className='flex items-center gap-4'>
          {onCompact && <SizeButton onClick={() => onCompact(false)}>Expand</SizeButton>}
          <ConnectorOrb tone='blue' onConnectEnd={onConnectEnd} />
        </div>
      </div>
      <div className='mt-1.5 flex items-baseline gap-1.5 text-xs text-gray-500 dark:text-gray-400'>
        <span className='font-sans-flex text-2xl font-medium tabular-nums tracking-tight text-black dark:text-gray-200'>{formatCurrency(view === 'month' ? monthly : monthly * 12)}</span>
        per {view}
        <span className='ml-auto'><ShareNumber share={share} tone='text-blue' /></span>
        of income
      </div>
      <p className='mb-1.5 mt-auto flex justify-between text-xs leading-4 text-gray-500 dark:text-gray-400'>
        {goal ? <><span>{formatDollars(goal)} goal</span>{monthsToGoal !== null && <span>{wait(monthsToGoal)}</span>}</> : 'No goal set'}
      </p>
      <Strip level={level} />
    </div>
  )

  return (
    <div className='card-grain relative flex flex-col bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 border-[0.5px] p-5 rounded-xl h-[24rem] w-[30rem] shadow-sm dark:text-gray-200'>
      <div className='relative z-10 flex items-start gap-4 font-outfit'>
        <CardTitle tone='text-blue' category={purpose} label='Saving' name={name} placeholder='Saving name' editing={editing} />
        {/* what it's for, then the Month / Annual toggle */}
        <div className='flex shrink-0 items-center gap-4'>
          <p className='text-sm'>{purpose}</p>
          <button
            type='button'
            onClick={() => setView(view === 'month' ? 'year' : 'month')}
            className='bg-black dark:bg-gray-200 px-3 py-1 text-sm text-white cursor-pointer font-jetbrains-mono dark:text-black'
          >
            {view === 'month' ? 'Month' : 'Annual'}
          </button>
        </div>
      </div>

      {/* Contribution, big, per month or per year (flipped by the toggle; the
          number animates up/down like the income and expense cards) */}
      <div className='relative z-10 mt-3 flex items-baseline gap-2'>
        <AnimatedNumber
          value={view === 'month' ? monthly : monthly * 12}
          format={formatCurrency}
          className='font-sans-flex text-4xl font-medium tabular-nums tracking-tight'
        />
        <p className='font-outfit text-sm text-gray-500 dark:text-gray-400'>per {view}</p>
        <p className='ml-auto flex items-baseline gap-1.5 font-outfit text-sm text-gray-500 dark:text-gray-400'>
          <ShareNumber share={share} tone='text-blue' />
          of income
        </p>
      </div>

      {/* Funded by (no specific income = "General income"), and the switch to the compact card */}
      <div className='relative z-10 mt-3 flex items-center gap-3 font-outfit text-xs text-gray-500 dark:text-gray-400'>
        <span className='flex min-w-0 items-center gap-1.5'>
          <span className='h-1.5 w-1.5 shrink-0 rounded-full bg-green-500' />
          <span className='truncate'>Funded by {fundedBy || 'General income'}</span>
        </span>
        {onCompact && <span className='ml-auto flex'><SizeButton disabled={editing} onClick={() => onCompact(true)}>Compact</SizeButton></span>}
      </div>

      {/* Dashed divider, then the goal (optional) */}
      <div className='relative z-10 mt-3 max-w-[55%] border-t border-dashed border-gray-300 dark:border-gray-700' />
      <div className='relative z-10 mt-4 max-w-[55%] font-outfit'>
        {goal ? (
          <>
            <p className='text-xs uppercase tracking-wider text-blue'>Goal</p>
            <p className='font-sans-flex text-3xl font-semibold tabular-nums tracking-tight text-black dark:text-gray-200'>{formatCurrency(goal)}</p>
            {monthsToGoal !== null && (
              <p className='mt-1 text-sm text-gray-500 dark:text-gray-400'>
                <span className='font-sans-flex font-semibold tabular-nums text-blue'>{wait(monthsToGoal)}</span> to go at this rate
              </p>
            )}
          </>
        ) : (
          <p className='text-sm text-gray-400 dark:text-gray-500'>No goal set</p>
        )}
      </div>

      {/* Edit + Delete, then the blue connector orb, bottom left */}
      <div className='absolute bottom-5 left-5 z-10 flex gap-2'>
        <CardButtons onEdit={onEdit} onDelete={onDelete} disabled={editing} />
        <div className={editing ? 'opacity-40' : ''}>
          <ConnectorOrb tone='blue' disabled={editing} onConnectEnd={onConnectEnd} />
        </div>
      </div>

      {/* Orb: clipped by the card so it runs off the lower-right corner */}
      <div className='pointer-events-none absolute inset-0 overflow-hidden rounded-xl'>
        <SavingsOrb level={level} percent={yearly} mode={view} />
      </div>
    </div>
  )
}
