import type { ReactNode } from 'react'
import { formatDollars as money } from '@/lib/flow/money'
import type { Analysis } from '@/lib/flow/results'

// The results' month, drawn in little squares like the sidebar's health: what comes in, what goes out and the
// difference, each number said once.

const SQUARES = 28 // across the sidebar
const small = 'font-jetbrains-mono text-xs font-extralight text-gray-500 dark:text-gray-400'

// A line of squares: `skip` empty ones, then each part in its color
function Squares({ skip = 0, parts }: { skip?: number; parts: { count: number; color: string }[] }) {
  const colors = [...Array<string>(skip).fill(''), ...parts.flatMap(({ count, color }) => Array<string>(count).fill(color))]
  return (
    <div className='mt-2 grid gap-[3px]' style={{ gridTemplateColumns: `repeat(${SQUARES}, minmax(0, 1fr))` }} aria-hidden>
      {colors.map((color, i) => <span key={i} className={`aspect-square ${color}`} />)}
    </div>
  )
}

function Line({ label, amount, tone = '', children }: { label: string; amount: string; tone?: string; children: ReactNode }) {
  return (
    <div>
      <p className='flex items-baseline justify-between font-outfit text-sm'>
        {label}
        <span className={`font-sans-flex text-xl tabular-nums ${tone}`}>{amount}</span>
      </p>
      {children}
    </div>
  )
}

// What comes in, what goes out, and the difference, all on one scale: the difference sits where the two part ways.
export default function ResultsMonth({ analysis: { kind, income, bills, savings, out, leftOver } }: { analysis: Analysis }) {
  const top = Math.max(income, out)
  const count = (n: number) => (n > 0.5 ? Math.max(1, Math.round((n / top) * SQUARES)) : 0)
  const short = leftOver < -0.5
  const gap = Math.min(count(Math.abs(leftOver)), SQUARES - 1) // both sides always show at least a square
  const wide = SQUARES - gap // the smaller of the two
  const outWide = short ? SQUARES : wide
  const saved = bills > 0.5 ? Math.min(count(savings), outWide - 1) : outWide
  return (
    <div className='flex flex-col gap-5'>
      <Line label='Comes in' amount={money(income)}>
        <Squares parts={[{ count: short ? wide : SQUARES, color: 'bg-mygold' }]} />
      </Line>
      <Line label='Goes out' amount={money(out)}>
        <Squares parts={[{ count: outWide - saved, color: 'bg-black dark:bg-gray-200' }, { count: saved, color: 'bg-blue' }]} />
        <p className={`mt-2 flex gap-4 ${small}`}>
          <span className='flex items-center gap-1.5'><span className='h-2 w-2 bg-black dark:bg-gray-200' />Expenses {money(bills)}</span>
          {savings > 0 && <span className='flex items-center gap-1.5'><span className='h-2 w-2 bg-blue' />Savings {money(savings)}</span>}
        </p>
      </Line>
      {gap > 0 && (
        <Line label={short ? 'Short' : 'Left over'} amount={money(Math.abs(leftOver))} tone={short ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-500'}>
          <Squares skip={wide} parts={[{ count: gap, color: short ? 'bg-red-500' : 'bg-green-500' }]} />
          {/* the headline only counts the bills, so say what makes up the rest */}
          {kind === 'overspending' && savings > 0 && <p className={`mt-2 text-right ${small}`}>{money(bills - income)} in bills + {money(savings)} in savings</p>}
        </Line>
      )}
    </div>
  )
}
