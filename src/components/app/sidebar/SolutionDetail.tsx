'use client'

import { useEffect, useState } from 'react'
import { formatDollars } from '@/lib/flow/money'
import type { Analysis, Solution } from '@/lib/flow/results'
import Goldie from '../Goldie'
import VoiceBars from './VoiceBars'
import { FixPrompt } from '../feedback/FeedbackPrompts'
import { sendPrompt } from '../feedback/sendFeedback'
import { getFeedbackState, markDone } from '@/hooks/feedbackStore'

// What happens if the user picks one solution: the sidebar shows the month
// before and after and what it costs them, while the grid shows the suggested
// edit on the card (see board/SuggestedEdit.tsx). All of it is worked out from
// the board in src/lib/flow/results.ts.

const money = formatDollars

// The type label's color, by the kind of card the solution changes (as on the grid).
const KIND_COLOR = { saving: 'text-blue', expense: 'text-red-500', group: 'text-red-500', income: 'text-green-600' }

export default function SolutionDetail({ solution, analysis, feedbackOn, onBack }: { solution: Solution; analysis: Analysis; feedbackOn: boolean; onBack: () => void }) {
  // asked once per fix: decided when the page opens
  const [askFix] = useState(() => feedbackOn && !getFeedbackState().done.includes(`fix:${solution.id}`))
  // Escape goes back to the results
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onBack() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onBack])

  const { after } = solution
  const leftOverAfter = after.income - after.bills - after.savings
  // each figure as it is now and as it would be, and whether it changes
  const rows = [
    { label: 'Income', now: money(analysis.income), after: money(after.income), changes: Math.round(after.income) !== Math.round(analysis.income) },
    { label: 'Expenses', now: money(analysis.bills), after: money(after.bills), changes: Math.round(after.bills) !== Math.round(analysis.bills) },
    { label: 'Savings', now: money(analysis.savings), after: money(after.savings), changes: Math.round(after.savings) !== Math.round(analysis.savings) },
  ]

  return (
    // bottom padding, as on the results: the scroll area runs past the screen's edge and the fade covers the last 64px
    <div className='mt-10 pb-32'>
      {/* Goldie and her voice on top (the same spot as on the results), introducing the suggestion */}
      <div className='flex items-center gap-3'>
        <Goldie size={28} />
        <VoiceBars />
      </div>
      <p className='mt-3 text-sm font-light font-outfit italic text-gray-500 dark:text-gray-400'>“Psst… here’s a suggestion that might help.”</p>
      <div className='mt-5 border-t border-dashed border-gray-300 dark:border-gray-700' />

      <button
        type='button'
        onClick={onBack}
        className='mt-5 flex items-center gap-1 text-xs font-jetbrains-mono text-gray-500 dark:text-gray-400 transition-colors hover:text-black dark:hover:text-gray-200 cursor-pointer'
      >
        <i className='bx bx-chevron-left text-base'></i>
        Back to results
      </button>

      <p className='mt-6 text-xs font-jetbrains-mono font-extralight text-gray-400 dark:text-gray-500'>Suggested change</p>
      <p className='mt-1 text-3xl font-outfit leading-tight text-black dark:text-gray-200'>{solution.title}</p>

      {/* Why it would help */}
      <p className='mt-3 text-sm font-light font-outfit leading-relaxed text-gray-500 dark:text-gray-400'>{solution.why}</p>

      {/* A month, now and after */}
      <p className='mt-10 text-2xl font-outfit leading-tight text-black dark:text-gray-200'>Here’s your month after.</p>
      <p className='mt-1 text-sm font-light font-outfit text-gray-400 dark:text-gray-500'>How it looks before and after the change.</p>
      <table className='mt-3 w-full text-xs font-jetbrains-mono'>
        <thead>
          <tr className='border-b border-gray-200 dark:border-gray-800 text-xs text-gray-400 dark:text-gray-500'>
            <th className='pb-2 text-left font-extralight'>Each month</th>
            <th className='pb-2 text-right font-extralight'>Now</th>
            <th className='pb-2 text-right font-extralight'>After</th>
          </tr>
        </thead>
        <tbody className='divide-y divide-gray-100 dark:divide-gray-800'>
          {rows.map(row => (
            <tr key={row.label}>
              <td className='py-2 font-extralight text-gray-600 dark:text-gray-300'>{row.label}</td>
              <td className='py-2 text-right font-sans-flex text-gray-400 dark:text-gray-500'>{row.now}</td>
              <td className={`py-2 text-right font-sans-flex ${row.changes ? 'text-green-600' : 'text-black dark:text-gray-200'}`}>{row.after}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className='border-t border-gray-200 dark:border-gray-800'>
            <td className='pt-2 font-extralight text-gray-600 dark:text-gray-300'>Left over</td>
            <td className={`pt-2 text-right font-sans-flex ${analysis.leftOver < 0 ? 'text-red-600' : 'text-green-600'}`}>{money(analysis.leftOver)}</td>
            <td className={`pt-2 text-right font-sans-flex ${leftOverAfter < -0.5 ? 'text-red-600' : 'text-green-600'}`}>{money(leftOverAfter)}</td>
          </tr>
        </tfoot>
      </table>

      {/* What it costs */}
      <p className='mt-10 text-2xl font-outfit leading-tight text-black dark:text-gray-200'>Here’s what it costs.</p>
      <p className='mt-1 text-sm font-light font-outfit text-gray-400 dark:text-gray-500'>The trade-off, plainly.</p>
      {/* Each cost as a card in the app's style: type label, name, a pinging dot, the big new figure and where it was */}
      <div className='mt-3 flex flex-col gap-3'>
        {solution.costs.map(cost => (
          <div key={cost.label} className='relative rounded-xl border-[0.5px] border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 shadow-sm'>
            <p className={`text-xs font-light font-outfit ${KIND_COLOR[solution.target]}`}>{solution.label}</p>
            <p className='text-lg font-outfit'>{cost.label}</p>

            <div className='absolute top-4 right-4 flex items-center gap-2 font-outfit'>
              <span className='relative flex h-2 w-2'>
                <span className='absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-500 opacity-75'></span>
                <span className='relative inline-flex h-2 w-2 rounded-full bg-amber-500'></span>
              </span>
              <p className='text-sm'>Cost</p>
            </div>

            <p className='mt-3 font-sans-flex text-3xl font-medium tabular-nums tracking-tight'>{cost.to}</p>
            {cost.from && (
              <p className='mt-2 flex items-center gap-2 font-outfit text-xs text-gray-500 dark:text-gray-400'>
                <span className='h-1.5 w-1.5 shrink-0 rounded-full bg-gray-300 dark:bg-gray-700' />
                Was <span className='font-sans-flex tabular-nums text-gray-700 dark:text-gray-300'>{cost.from}</span>
              </p>
            )}
          </div>
        ))}
      </div>
      <p className='mt-4 text-sm font-light font-outfit leading-relaxed text-gray-500 dark:text-gray-400'>{solution.note}</p>

      {/* Would they really do it? */}
      {askFix && (
        <div className='mt-10'>
          <FixPrompt onSend={async data => {
            markDone(`fix:${solution.id}`)
            return sendPrompt('fix', data, analysis, solution.id)
          }} />
        </div>
      )}
    </div>
  )
}
