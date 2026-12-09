'use client'

import { useState } from 'react'
import OrbLights from './OrbLights'
import { formatCurrency, monthlySaving, type SavingsFrequency } from '@/lib/flow/money'
import type { SavingsPurpose } from '@/lib/flow/types'
import AnimatedNumber from '../income-card/AnimatedNumber'
import CardButtons from '../expense-card/CardButtons'
import ConnectorOrb from '../income-card/ConnectorOrb'

// Text cursor blink (hard on/off), shown after the name while editing.
const CARET_CSS = `
@keyframes savings-caret { 50% { opacity: 0; } }
.savings-caret { animation: savings-caret 1s steps(1, end) infinite; }
`

// Savings component card. Same base styling as the income and expense cards
// (white, thin gray border, rounded-xl). Blue is Saving's color.
// Visual: a big round orb in the lower-right corner, partly
// off the card's edge, in the income funnel's style but blue: lightest blue at
// its rim, darker toward its center, with a glowing outline and white square
// lights that shooting stars streak across.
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
  return (
    <div className='card-grain relative flex flex-col bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 border-[0.5px] p-5 rounded-xl h-[24rem] w-[30rem] shadow-sm dark:text-gray-200'>
      <p className='text-xs font-light font-outfit text-blue'>Saving</p>
      <p className='flex h-7 items-center text-lg font-outfit'>
        {name ? <span className='whitespace-pre'>{name}</span> : !editing && <span className='text-gray-300 dark:text-gray-600'>Saving name</span>}
        {editing && (
          <>
            <style>{CARET_CSS}</style>
            <span className='savings-caret ml-0.5 h-5 w-[2px] bg-black dark:bg-gray-200' />
          </>
        )}
      </p>

      {/* Contribution, big, per month or per year (flipped by the toggle; the
          number animates up/down like the income and expense cards) */}
      <div className='relative z-10 mt-3 flex items-baseline gap-2'>
        <AnimatedNumber
          value={view === 'month' ? monthly : monthly * 12}
          format={formatCurrency}
          className='font-sans-flex text-4xl font-medium tabular-nums tracking-tight'
        />
        <p className='font-outfit text-sm text-gray-500 dark:text-gray-400'>per {view}</p>
      </div>

      {/* Share of income (feeds the savings rate in results) */}
      <p className='relative z-10 mt-2 flex items-baseline gap-1 font-outfit text-xs text-gray-500 dark:text-gray-400'>
        {share === null ? (
          <span className='font-sans-flex text-base text-gray-300 dark:text-gray-600'>—</span>
        ) : (
          <span className='font-sans-flex text-base font-medium tabular-nums text-black dark:text-gray-200'>{share.toFixed(0)}%</span>
        )}
        of income
      </p>

      {/* Funded by (no specific income = "General income") */}
      <p className='relative z-10 mt-2 flex min-w-0 max-w-[55%] items-center gap-1.5 font-outfit text-xs text-gray-500 dark:text-gray-400'>
        <span className='h-1.5 w-1.5 shrink-0 rounded-full bg-green-500' />
        <span className='truncate'>Funded by {fundedBy || 'General income'}</span>
      </p>

      {/* Dashed divider, then the goal (optional) */}
      <div className='relative z-10 mt-3 max-w-[55%] border-t border-dashed border-gray-300 dark:border-gray-700' />
      <div className='relative z-10 mt-4 max-w-[55%] font-outfit'>
        {goal ? (
          <>
            <p className='text-xs uppercase tracking-wider text-blue'>Goal</p>
            <p className='font-sans-flex text-3xl font-semibold tabular-nums tracking-tight text-black dark:text-gray-200'>{formatCurrency(goal)}</p>
            {monthsToGoal !== null && (
              <p className='mt-1 text-sm text-gray-500 dark:text-gray-400'>
                <span className='font-sans-flex font-semibold tabular-nums text-blue'>{monthsToGoal} month{monthsToGoal === 1 ? '' : 's'}</span> to go at this rate
              </p>
            )}
          </>
        ) : (
          <p className='text-sm text-gray-400 dark:text-gray-500'>No goal set</p>
        )}
      </div>

      {/* Top right: blue pinging dot, purpose, then the Month / Annual toggle */}
      <div className='absolute top-5 right-5 z-10 flex items-center gap-4 font-outfit'>
        <div className='flex items-center gap-2'>
          <span className='relative flex h-2 w-2'>
            <span className='absolute inline-flex h-full w-full animate-ping rounded-full bg-blue opacity-75'></span>
            <span className='relative inline-flex h-2 w-2 rounded-full bg-blue'></span>
          </span>
          <p className='text-sm'>{purpose}</p>
        </div>
        <button
          type='button'
          onClick={() => setView(view === 'month' ? 'year' : 'month')}
          className='bg-black dark:bg-gray-200 px-3 py-1 text-sm text-white cursor-pointer font-jetbrains-mono dark:text-black'
        >
          {view === 'month' ? 'Month' : 'Annual'}
        </button>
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
        <div className='absolute -right-20 -bottom-20 h-72 w-72'>
          <svg
            className='absolute inset-0 h-full w-full overflow-visible [filter:drop-shadow(0_0_4px_rgba(147,197,253,0.9))_drop-shadow(0_0_12px_rgba(96,165,250,0.7))_drop-shadow(0_0_28px_rgba(59,130,246,0.45))]'
            viewBox='0 0 100 100'
            aria-hidden='true'
          >
            <defs>
              {/* dark blue in the middle, lightest blue at the rim */}
              <radialGradient id='orb-fill' cx='50%' cy='50%' r='50%'>
                <stop offset='0%' stopColor='#1e3a8a' />
                <stop offset='55%' stopColor='#1d4ed8' />
                <stop offset='85%' stopColor='#3b82f6' />
                <stop offset='100%' stopColor='#93c5fd' />
              </radialGradient>
            </defs>
            <circle cx='50' cy='50' r='48' fill='url(#orb-fill)' stroke='#bfdbfe' strokeWidth={1.5} />
          </svg>
          {/* white square lights: shooting stars on Month, fireworks on Annual */}
          <OrbLights mode={view} className='absolute inset-0 h-full w-full' />
        </div>
      </div>
    </div>
  )
}
