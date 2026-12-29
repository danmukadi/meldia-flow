'use client'

import type { ExpenseCategory, SavingsPurpose } from '@/lib/flow/types'
import { formatCurrency } from '@/lib/flow/money'
import ConnectorOrb from '../income-card/ConnectorOrb'
import CategoryIcon from './CategoryIcon'
import HeartbeatGrid from './HeartbeatGrid'
import ScrollingName from './ScrollingName'

// What a single expense (ExpenseCard.tsx) and a group of them (ExpenseGroupCard.tsx) have in common. A saving uses the title, the share and the button too, in blue.

// Text cursor blink (hard on/off), shown after the name while editing.
const CARET_CSS = `
@keyframes expense-caret { 50% { opacity: 0; } }
.expense-caret { animation: expense-caret 1s steps(1, end) infinite; }
`

// Switches between the full and the compact card: small text, with some room around it to press.
export const SizeButton = ({ children, disabled, onClick }: { children: string; disabled?: boolean; onClick: () => void }) => (
  <button type='button' disabled={disabled} onClick={onClick} className='-m-2 shrink-0 cursor-pointer p-2 font-jetbrains-mono text-[11px] leading-4 text-gray-500 transition-colors hover:text-black disabled:cursor-not-allowed disabled:opacity-40 dark:text-gray-400 dark:hover:text-white'>{children}</button>
)

// A picture of the category, then what the card is and its name.
export function CardTitle({ category, label, name, placeholder, editing = false, tone = 'text-red-500' }: { tone?: string; category: ExpenseCategory | SavingsPurpose; label: string; name: string; placeholder: string; editing?: boolean }) {
  return (
    <div className='flex min-w-0 flex-1 items-center gap-3 font-outfit'>
      <CategoryIcon category={category} className={`size-9 shrink-0 ${tone}`} />
      <div className='min-w-0 flex-1'>
        <p className={`text-xs font-light ${tone}`}>{label}</p>
        <div className='flex h-7 items-center text-lg'>
          {editing ? (
            <>
              <style>{CARET_CSS}</style>
              {/* while it's typed the end stays in view, with the cursor */}
              <span className='flex min-w-0 justify-end overflow-hidden whitespace-pre'>{name}</span>
              <span className='expense-caret ml-0.5 h-5 w-[2px] shrink-0 bg-black dark:bg-gray-200' />
            </>
          ) : name ? <ScrollingName name={name} /> : <span className='truncate text-gray-300 dark:text-gray-600'>{placeholder}</span>}
        </div>
      </div>
    </div>
  )
}

// How much of the income it takes, in large type. share is a percentage; null = no income to compare with.
export const ShareNumber = ({ share, tone = 'text-red-500' }: { share: number | null; tone?: string }) => (
  <span className={`font-sans-flex text-2xl font-medium tabular-nums tracking-tight ${share === null ? 'text-gray-300 dark:text-gray-600' : tone}`}>
    {share === null ? '—' : share > 0 && share < 1 ? '<1%' : `${share.toFixed(0)}%`}
  </span>
)

// The part of the grid it fills (0..1). With no income yet there's nothing to fill, only a heartbeat.
export const takenOf = (share: number | null, amount: number) => (share !== null ? share / 100 : amount > 0 ? undefined : 0)

// The small card: no edit or delete, category, or who pays. EXPENSE_COMPACT_SIZE in lib/flow/constants.ts.
export function CompactExpense({ category, label, name, cost, view, share, intensity, beats, onExpand, onConnectEnd }: {
  category: ExpenseCategory
  label: string
  name: string
  cost: number // per `view`
  view: 'month' | 'year'
  share: number | null
  intensity: number
  beats?: number
  onExpand?: () => void // without it there's no button (a picture of a card)
  onConnectEnd?: (at: { x: number; y: number }) => void
}) {
  return (
    <div className='card-grain relative flex h-40 w-[22rem] flex-col rounded-xl border-[0.5px] border-gray-200 bg-white p-4 font-outfit shadow-sm dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200'>
      <div className='flex items-center gap-3'>
        <CardTitle category={category} label={label} name={name} placeholder='' />
        <div className='flex items-center gap-4'>
          {onExpand && <SizeButton onClick={onExpand}>Expand</SizeButton>}
          <ConnectorOrb tone='red' onConnectEnd={onConnectEnd} />
        </div>
      </div>
      <div className='mt-1.5 flex items-baseline gap-1.5 text-xs text-gray-500 dark:text-gray-400'>
        <span className='font-sans-flex text-2xl font-medium tabular-nums tracking-tight text-black dark:text-gray-200'>{formatCurrency(cost)}</span>
        per {view}
        <span className='ml-auto'><ShareNumber share={share} /></span>
        of income
      </div>
      <div className='pointer-events-none mt-auto h-[35px]'>
        <HeartbeatGrid mode={view} intensity={intensity} beats={beats} share={takenOf(share, cost)} className='h-full w-full' />
      </div>
    </div>
  )
}
