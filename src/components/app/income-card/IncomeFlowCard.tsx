'use client'

import { useEffect, useState } from 'react'
import FunnelDots, { FUNNEL_COLUMNS, funnelPath, type FunnelMode } from './FunnelDots'
import AnimatedNumber from './AnimatedNumber'
import useTweened from './useTweened'
import ConnectorOrb from './ConnectorOrb'
import { formatCurrency, incomeForPeriod, type Period, type PayFrequency } from '@/lib/flow/money'

// Income component card: employer, period toggle, income amount, where-it-goes
// metrics, and the animated light funnel. Fixed size: 46rem x 30rem.

// Clicking the black box cycles through these; "Last x days" and the funnel's
// light animation follow along.
// change  = dummy % change in what's left over vs the previous period (not shown in v1)
// shares  = dummy share of income still there after each stage (see STAGES), per period.
//           These also size the funnel's 4 blocks, so the funnel reshapes between periods.
const PERIODS: { label: string; per: Period; days: number; mode: FunnelMode; change: number; shares: number[] }[] = [
  { label: 'Week', per: 'week', days: 7, mode: 'streaks', change: 4.2, shares: [1, 0.71, 0.49, 0.31] },
  // rent and most bills land monthly, so less is left after bills
  { label: 'Month', per: 'month', days: 30, mode: 'wave', change: -1.8, shares: [1, 0.72, 0.38, 0.19] },
  // a tax refund and a bonus over the year leave a bit more
  { label: 'Annual', per: 'year', days: 365, mode: 'twinkle', change: 11.6, shares: [1, 0.76, 0.52, 0.36] },
]

const formatPercent = (n: number) => `${n.toFixed(1)}%`

// Where a paycheck goes, one stage per funnel block (left to right). Each
// period's `shares` gives how much of income is still there after each stage.
const STAGES = [
  'Income',
  'Take-home',   // after taxes and deductions
  'After bills', // after rent, utilities, subscriptions...
  'Left over',   // after everyday spending
]

// Buttons stacked in the card's bottom-right corner, above the connector orb.
// icon = boxicons class name.
// Dashed-circle button style shared by the bottom-right buttons.
const CIRCLE_BUTTON = 'group flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-dashed border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 transition-colors hover:border-gray-500 dark:hover:border-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 disabled:cursor-not-allowed disabled:hover:border-gray-300 dark:disabled:hover:border-gray-700 disabled:hover:bg-white dark:disabled:hover:bg-gray-900'
const CIRCLE_ICON = 'text-lg text-gray-500 dark:text-gray-400 transition-colors group-hover:text-gray-900 dark:group-hover:text-gray-100'

// Height of the funnel's first block (100% of income), as a fraction of the
// funnel area. The other blocks are this times their share.
const FUNNEL_MAX_HEIGHT = 0.65

// Props:
//   source / payAmount / frequency: the income's data (defaults = demo data for /app/test)
//   editing:  the user is filling this income in from the Command Center: the
//             name shows a typing cursor and the corner buttons are disabled
//   onDelete: called by the Delete button (needs a second click to confirm)
//   onEdit:   called by the Edit button
//   onConnectEnd: the connector orb was dragged and released at this screen point
//   shaped:   false = the funnel is a flat rectangle, because where the money goes
//             (take-home, bills, left over) isn't known yet. It takes its funnel
//             shape once those come from connected components.
//   runId:    goes up with every run of the system (0 = never run). From a run on
//             the breakdown row opens by default; the + button still closes it.
//   forceBreakdown: open the breakdown row whatever the + button says (a suggestion
//             on the grid is showing what it would improve)
//   compareShares: the shares as they are now, when `shares` shows what a
//             suggestion would change: Left over then turns green and shows its
//             gain under it (arrow and amount, like the old "vs last period" metric)
//   shares:   what's left of the income after each stage (Income, Take-home, After
//             bills, Left over), as shares of the income: they size the funnel's
//             blocks and the amounts. The last can go below 0. Left out = the
//             demo shares for each period (/app/test).
interface IncomeFlowCardProps {
  shaped?: boolean
  shares?: number[]
  runId?: number
  forceBreakdown?: boolean
  compareShares?: number[]
  source?: string
  payAmount?: number
  frequency?: PayFrequency
  editing?: boolean
  onDelete?: () => void
  onEdit?: () => void
  onConnectEnd?: (at: { x: number; y: number }) => void
}

// Text cursor blink (hard on/off), shown after the name while editing.
const CARET_CSS = `
@keyframes income-caret { 50% { opacity: 0; } }
.income-caret { animation: income-caret 1s steps(1, end) infinite; }
`

export default function IncomeFlowCard({
  source = 'Northwind Heating and Coolant Co.',
  payAmount = 1066.88,
  frequency = 'bi-weekly',
  editing = false,
  onDelete,
  onEdit,
  onConnectEnd,
  shaped = true,
  shares,
  runId = 0,
  forceBreakdown = false,
  compareShares,
}: IncomeFlowCardProps = {}) {
  const incomeFor = (per: Period) => incomeForPeriod(payAmount, frequency, per)
  // Delete needs two clicks: the first arms it (red) for a few seconds.
  const [deleteArmed, setDeleteArmed] = useState(false)
  useEffect(() => {
    if (!deleteArmed) return
    const timer = setTimeout(() => setDeleteArmed(false), 3000)
    return () => clearTimeout(timer)
  }, [deleteArmed])
  const [periodIndex, setPeriodIndex] = useState(1) // starts on Month
  // The Income / Take-home / After bills / Left over breakdown is extra info,
  // hidden until expanded with the + button. Once the system has been run it
  // starts open, and opens again with each new run.
  const [showBreakdown, setShowBreakdown] = useState(runId > 0)
  const [seenRun, setSeenRun] = useState(runId)
  if (runId !== seenRun) {
    setSeenRun(runId)
    setShowBreakdown(true)
  }
  const breakdownOpen = showBreakdown || forceBreakdown
  const period = PERIODS[periodIndex]
  // Funnel block heights, animated from the old period's shape to the new one.
  // Not shaped yet: every block is full height, so the funnel is a rectangle.
  // Switching shaped on later animates it into the funnel.
  const stageShares = shares ?? period.shares
  // a block never closes up completely, even with nothing left over
  // what a suggestion would add to Left over, per the period shown (0 when not comparing)
  const leftOverGain = compareShares && shaped ? (stageShares[STAGES.length - 1] - compareShares[STAGES.length - 1]) * incomeFor(period.per) : 0
  const funnelSteps = useTweened(stageShares.map((share) => (shaped ? Math.min(1, Math.max(0.02, share)) : 1) * FUNNEL_MAX_HEIGHT))

  return (
        <div className='card-grain relative flex flex-col bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 border-[0.5px] p-5 rounded-xl h-[30rem] w-[46rem] shadow-sm dark:text-gray-200'>
            <div className='flex items-start justify-between font-outfit'>
                {/* Top left: component type + income source (employer) */}
                <div>
                    <p className='text-xs font-light text-green-600'>Income</p>
                    <p className='flex h-7 items-center text-lg font-outfit'>
                        {source ? <span className='whitespace-pre'>{source}</span> : !editing && <span className='text-gray-300 dark:text-gray-600'>Income source</span>}
                        {editing && (
                            <>
                                <style>{CARET_CSS}</style>
                                <span className='income-caret ml-0.5 h-5 w-[2px] bg-black dark:bg-gray-200' />
                            </>
                        )}
                    </p>
                </div>

                {/* Top right: cash flow status + period toggle */}
                <div className='flex items-center gap-4'>
                    <div className='flex items-center gap-2'>
                        <span className='relative flex h-2 w-2'>
                            <span className='absolute inline-flex h-full w-full animate-ping rounded-full bg-green-500 opacity-75'></span>
                            <span className='relative inline-flex h-2 w-2 rounded-full bg-green-500'></span>
                        </span>
                        <p className='text-sm'>Cash flow</p>
                        <div className='bg-black dark:bg-gray-200 h-1 w-1 rounded-full'></div>
                        <p className='text-sm text-gray-500 dark:text-gray-400'>Last <AnimatedNumber value={period.days} className='font-sans-flex tabular-nums' /> days</p>
                    </div>

                    <button
                        type='button'
                        onClick={() => setPeriodIndex((periodIndex + 1) % PERIODS.length)}
                        className='bg-black dark:bg-gray-200 px-3 py-1 text-sm text-white cursor-pointer font-jetbrains-mono dark:text-black'
                    >
                        {period.label}
                    </button>
                </div>
            </div>


            {/* Lower section, below the top row */}
            <div className='relative mt-5 flex flex-1 flex-col'>
                {/* Dashed lines (absolute): after columns 1-3, from here to the card's bottom
                    edge, ignoring the card's padding. The 4th line (where the funnel ends) is hidden. */}
                <div className='pointer-events-none absolute -left-5 -right-5 top-0 -bottom-5 grid grid-cols-5'>
                    <div className='border-r border-dashed border-gray-200/50 dark:border-gray-700/40'></div>
                    <div className='border-r border-dashed border-gray-200/50 dark:border-gray-700/40'></div>
                    <div className='border-r border-dashed border-gray-200/50 dark:border-gray-700/40'></div>
                    <div></div>
                    <div></div>
                </div>

                {/* Income amount (in flow), on top of the dashed lines */}
                <div className='relative z-10 flex items-baseline gap-2'>
                    <AnimatedNumber value={incomeFor(period.per)} format={formatCurrency} className='font-sans-flex text-4xl font-medium tabular-nums tracking-tight' />
                    <p className='font-outfit text-sm text-gray-500 dark:text-gray-400'>per {period.per}</p>
                </div>

                {/* Metrics row: one per funnel block in columns 1-4.
                    -mx-5 + px-5 lines each metric up with its column.
                    Collapsed by default; slides open (grid-rows 0fr -> 1fr) with the + button. */}
                <div className={`relative z-10 grid transition-[grid-template-rows,opacity] duration-300 ease-out ${breakdownOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                <div className='overflow-hidden'>
                <div className='-mx-5 mt-6 grid grid-cols-5'>
                    {STAGES.map((stage, i) => (
                        <div key={stage} className='px-5'>
                            <p className='font-outfit text-[11px] uppercase tracking-wider text-gray-500 dark:text-gray-400'>{stage}</p>
                            {/* Not shaped yet: only Income is known; the later stages show "—"
                                until they come from connected components */}
                            {shaped || i === 0 ? (
                                <>
                                    <AnimatedNumber
                                        value={incomeFor(period.per) * (shaped ? stageShares[i] : 1)}
                                        format={formatCurrency}
                                        // the last stage (Left over) is the headline number, so it's much bigger
                                        // (green while a suggestion is raising it, red when it's below 0)
                                        className={`mt-1 block font-sans-flex font-medium tabular-nums transition-colors duration-500 ${i === STAGES.length - 1 ? 'text-3xl tracking-tight' : 'text-sm'} ${i === STAGES.length - 1 && leftOverGain >= 0.5 ? 'text-green-600' : shaped && stageShares[i] < 0 ? 'text-red-600' : ''}`}
                                    />
                                    <p className='font-sans-flex text-[11px] tabular-nums text-gray-400 dark:text-gray-500'>
                                        <AnimatedNumber value={(shaped ? stageShares[i] : 1) * 100} format={formatPercent} /> of income
                                    </p>
                                    {/* what the open suggestion would add, in the style of the "vs last period" metric */}
                                    {i === STAGES.length - 1 && leftOverGain >= 0.5 && (
                                        <div className='mt-2'>
                                            <p className='font-outfit text-[11px] uppercase tracking-wider text-gray-500 dark:text-gray-400'>With this</p>
                                            <p className='mt-1 flex items-center gap-0.5 font-sans-flex text-sm font-medium tabular-nums text-green-600'>
                                                <i className='bx bx-up-arrow-alt text-base'></i>
                                                <AnimatedNumber value={leftOverGain} format={formatCurrency} />
                                            </p>
                                        </div>
                                    )}
                                </>
                            ) : (
                                <>
                                    <p className={`mt-1 font-sans-flex font-medium text-gray-300 dark:text-gray-600 ${i === STAGES.length - 1 ? 'text-3xl tracking-tight' : 'text-sm'}`}>—</p>
                                    <p className='font-outfit text-[11px] text-gray-400 dark:text-gray-500'>Not known yet</p>
                                </>
                            )}
                        </div>
                    ))}

                    {/* Column 5: "Vs last period" change is hidden for v1 (not enough data yet). */}
                </div>
                </div>
                </div>

                {/* Funnel area: fills the rest, edge to edge and down to the card's bottom */}
                <div className='relative -mx-5 -mb-5 flex-1'>
                    {/* Funnel: from the card's left edge to the hidden 4th dashed line
                        (FUNNEL_COLUMNS of the card's 5 columns; set in FunnelDots.tsx).
                        Vertically centered in its area (add translate-y-* to lower it, -translate-y-* to raise it).
                        Animated glowing dots inside (FunnelDots.tsx), glowing outline on top. */}
                    <div className='pointer-events-none absolute inset-y-0 left-0' style={{ width: `${(FUNNEL_COLUMNS / 5) * 100}%` }}>
                        {/* red-to-orange gradient fill + glowing outline, behind the lights */}
                        <svg
                            className='absolute inset-0 h-full w-full overflow-visible [filter:drop-shadow(0_0_4px_rgba(251,146,60,0.9))_drop-shadow(0_0_12px_rgba(249,115,22,0.7))_drop-shadow(0_0_28px_rgba(239,68,68,0.45))]'
                            viewBox='0 0 100 100'
                            preserveAspectRatio='none'
                            aria-hidden='true'
                        >
                            <defs>
                                {/* red on the left to orange on the right */}
                                <linearGradient id='funnel-fill' x1='0' y1='0' x2='1' y2='0'>
                                    <stop offset='0%' stopColor='#dc2626' />
                                    <stop offset='50%' stopColor='#ea580c' />
                                    <stop offset='100%' stopColor='#f97316' />
                                </linearGradient>
                                {/* lighter version of the same gradient for the outline */}
                                <linearGradient id='funnel-stroke' x1='0' y1='0' x2='1' y2='0'>
                                    <stop offset='0%' stopColor='#f87171' />
                                    <stop offset='50%' stopColor='#fb923c' />
                                    <stop offset='100%' stopColor='#fdba74' />
                                </linearGradient>
                            </defs>
                            <path
                                d={funnelPath(funnelSteps)}
                                fill='url(#funnel-fill)'
                                stroke='url(#funnel-stroke)'
                                strokeWidth={3}
                                strokeLinejoin='round'
                                vectorEffect='non-scaling-stroke'
                            />
                        </svg>
                        {/* animated white square lights (their glow is drawn in the canvas) */}
                        <FunnelDots mode={period.mode} steps={funnelSteps} className='absolute inset-0 h-full w-full' />
                    </div>
                </div>
            </div>

            {/* Bottom right, top to bottom: edit, expand/collapse, delete, connector orb.
                Each sits in a dashed circle and reacts on hover. */}
            <div className={`absolute bottom-5 right-5 z-10 flex flex-col gap-2 transition-opacity ${editing ? 'opacity-40' : ''}`}>
                <button type='button' aria-label='Edit' title='Edit' disabled={editing} onClick={() => onEdit?.()} className={CIRCLE_BUTTON}>
                    <i className={`bx bx-edit-alt ${CIRCLE_ICON}`}></i>
                </button>

                {/* Expand / collapse the breakdown */}
                <button
                    type='button'
                    aria-label={breakdownOpen ? 'Collapse' : 'Expand'}
                    title={breakdownOpen ? 'Collapse' : 'Expand'}
                    onClick={() => setShowBreakdown(!showBreakdown)}
                    disabled={editing}
                    className={CIRCLE_BUTTON}
                >
                    <i className={`bx ${breakdownOpen ? 'bx-minus' : 'bx-plus'} ${CIRCLE_ICON}`}></i>
                </button>

                <button
                    type='button'
                    aria-label={deleteArmed ? 'Click again to delete' : 'Delete'}
                    title={deleteArmed ? 'Click again to delete' : 'Delete'}
                    disabled={editing}
                    onClick={() => {
                        if (deleteArmed) { setDeleteArmed(false); onDelete?.() }
                        else setDeleteArmed(true)
                    }}
                    className={`group flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-dashed transition-colors disabled:cursor-not-allowed disabled:hover:border-gray-300 dark:disabled:hover:border-gray-700 disabled:hover:bg-white dark:disabled:hover:bg-gray-900 ${
                        deleteArmed ? 'border-red-500 bg-red-500' : 'border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 hover:border-red-500 hover:bg-red-50'
                    }`}
                >
                    <i className={`bx bx-trash text-lg transition-colors ${deleteArmed ? 'text-white' : 'text-gray-500 dark:text-gray-400 group-hover:text-red-600'}`}></i>
                </button>

                <ConnectorOrb disabled={editing} onConnectEnd={onConnectEnd} />
            </div>
        </div>
  )
}
