'use client'

// The sidebar's Results tab: what the system's run found, worked out from the
// board (src/lib/flow/results.ts; the rules are in docs/results.md). A finished
// run opens the sidebar on this tab.

import { useEffect, useState, type ReactNode } from 'react'
import { formatDollars } from '@/lib/flow/money'
import type { Analysis, Finding, Solution, Tone } from '@/lib/flow/results'
import Goldie from '../Goldie'
import { FeedbackLink, VerdictPrompt, WishPrompt } from '../feedback/FeedbackPrompts'
import { sendPrompt } from '../feedback/sendFeedback'
import { getFeedbackState, markDone, resultsPrompt } from '@/hooks/feedbackStore'
import PixelCue, { type PixelShape } from './PixelCue'
import VoiceBars from './VoiceBars'

const money = formatDollars

// The little 8-bit animation on each solution, by the kind of card it changes.
const SHAPE: Record<Solution['target'], PixelShape> = { saving: 'row', expense: 'square', group: 'square', income: 'column' }

// One solution, as a tall light gray card: a tiny 8-bit animation at the top
// left, the suggestion at the bottom left. Hovering turns the card white and
// freezes the animation, glowing gold.
function SolutionTab({ solution, onOpen }: { solution: Solution; onOpen: () => void }) {
  const [active, setActive] = useState(false)
  return (
    <button
      type='button'
      onClick={onOpen}
      onMouseEnter={() => setActive(true)}
      onMouseLeave={() => setActive(false)}
      onFocus={() => setActive(true)}
      onBlur={() => setActive(false)}
      className='flex h-28 w-full flex-col items-start justify-between rounded-lg bg-gray-100 dark:bg-gray-800 p-4 text-left text-gray-500 dark:text-gray-400 transition-all hover:bg-white dark:hover:bg-gray-900 hover:text-black dark:hover:text-gray-200 hover:shadow-sm cursor-pointer'
    >
      <PixelCue shape={SHAPE[solution.target]} glow={active} />
      <span className='text-sm font-outfit leading-tight'>{solution.button}</span>
    </button>
  )
}

// The type label's color, by the kind of card it's about (as on the grid).
const TONE_COLOR: Record<Tone, string> = { income: 'text-green-600', expense: 'text-red-500', saving: 'text-blue', system: 'text-yellow-500' }
const DOT_STYLE: Record<Finding['tag'], string> = { Warning: 'bg-amber-500', Notice: 'bg-gray-400', Good: 'bg-green-500' }
const BAR_STYLE: Record<Finding['tag'], string> = { Warning: 'bg-amber-400', Notice: 'bg-gray-400', Good: 'bg-green-500' }

// A finding, laid out like the cards on the grid.
export function FindingCard({ finding, showGuide = true }: { finding: Finding; showGuide?: boolean }) {
  const color = TONE_COLOR[finding.tone]
  return (
    <div className={`relative rounded-xl border-[0.5px] p-4 border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200 dark:shadow-none`}>
      <p className={`text-xs font-light font-outfit ${color}`}>{finding.kind}</p>
      <p className='text-lg font-outfit'>{finding.name}</p>

      {/* Top right: pinging dot and how serious, like the grid cards */}
      <div className='absolute top-4 right-4 flex items-center gap-2 font-outfit'>
        <span className='relative flex h-2 w-2'>
          <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${DOT_STYLE[finding.tag]}`}></span>
          <span className={`relative inline-flex h-2 w-2 rounded-full ${DOT_STYLE[finding.tag]}`}></span>
        </span>
        <p className='text-sm'>{finding.tag}</p>
      </div>

      <div className='mt-3 flex items-baseline gap-2'>
        <span className='font-sans-flex text-4xl font-medium tabular-nums tracking-tight'>{finding.big}</span>
        <p className='font-outfit text-sm text-gray-500 dark:text-gray-400'>{finding.unit}</p>
      </div>
      {finding.facts.length > 0 && (
        <div className='mt-2 flex items-center gap-3 font-outfit text-xs text-gray-500 dark:text-gray-400'>
          {finding.facts.map((fact, i) => (
            <span key={fact} className='flex items-center gap-3'>
              {i > 0 && <span className='h-1 w-1 shrink-0 rounded-full bg-gray-300 dark:bg-gray-700' />}
              {fact}
            </span>
          ))}
        </div>
      )}

      {showGuide && (
        <>
        <div className='mt-3 border-t border-dashed border-gray-300 dark:border-gray-700' />
        <p className={`mt-3 text-xs font-outfit uppercase tracking-wider ${color}`}>Usual guide</p>
        <p className='font-outfit text-sm text-gray-500 dark:text-gray-400'>{finding.guideText}</p>
        {/* Share of income, with a tick at the guide */}
        {finding.bar && (
          <div className='relative mt-3 h-1.5 rounded-full bg-gray-100 dark:bg-gray-800'>
            <div className={`h-full rounded-full ${BAR_STYLE[finding.tag]}`} style={{ width: `${Math.min(100, (finding.bar.share / finding.bar.scaleMax) * 100)}%` }} />
            <div className='absolute -top-1 h-3.5 w-px bg-gray-400' style={{ left: `${(finding.bar.guide / finding.bar.scaleMax) * 100}%` }} />
          </div>
        )}
        </>
      )}
    </div>
  )
}

// A number picked out in the text.
const N = ({ children }: { children: ReactNode }) => <span className='font-normal text-black dark:text-gray-200'>{children}</span>

// What to say about the run: the label and headline at the top, a short
// explanation, and a longer one on request. The numbers come from the analysis.
// For a guest the system is partial, and a partial system can only understate what
// goes out: bad news is firm, good news is provisional ("So far so good").
function words(a: Analysis, isGuest: boolean) {
  const { income, bills, savings, out, leftOver } = a
  const gap = out - income // how far the plan is past the income (when it is)
  const canSave = income - bills // what's left once the bills are paid

  if (a.kind === 'overspending') {
    const over = bills - income
    return {
      label: 'Top issue',
      note: isGuest ? 'This only counts what you’ve added, so the real picture can only be tighter.' : null,
      headline: `You’re spending ${money(over)} more than you earn.`,
      short: (
        <>
          Your bills come to <N>{money(bills)}</N>, but only <N>{money(income)}</N> comes in each month. That’s <N>{money(over)}</N> more than you earn{savings > 0 && <>, before the <N>{money(savings)}</N> you plan to save</>}. Take a look.
        </>
      ),
      long: (
        <>
          Your income is <N>{money(income)}</N> a month and your bills come to <N>{money(bills)}</N>, so the bills alone are <N>{money(over)}</N> more than comes in. {savings > 0 && <>On top of that you plan to save <N>{money(savings)}</N>, so <N>{money(out)}</N> goes out in all. </>}Over a year that gap is <N>{money(gap * 12)}</N>, and it has to be covered from somewhere, like savings or credit. None of this is a judgment on how you live. The fixes below are ways to close it.
        </>
      ),
    }
  }

  if (a.kind === 'plan') {
    return {
      label: 'Top issue',
      note: isGuest ? 'This only counts what you’ve added, so the real picture can only be tighter.' : null,
      headline: `Your plan is ${money(gap)} more than you earn.`,
      short: (
        <>
          Your bills come to <N>{money(bills)}</N> and you plan to save <N>{money(savings)}</N>, so <N>{money(out)}</N> goes out each month. Only <N>{money(income)}</N> comes in, so you can save <N>{money(canSave)}</N> of your <N>{money(savings)}</N>. Take a look.
        </>
      ),
      long: (
        <>
          Your income is <N>{money(income)}</N> a month. Your bills come to <N>{money(bills)}</N>, so <N>{money(canSave)}</N> is left once they’re paid. You plan to save <N>{money(savings)}</N>, which is <N>{money(gap)}</N> more than that. Your bills aren’t the problem: the plan is simply bigger than your income. As it stands you’d save <N>{money(canSave * 12)}</N> a year instead of the <N>{money(savings * 12)}</N> you planned. None of this is a judgment on how you live. The fixes below are ways to make the plan fit.
        </>
      ),
    }
  }

  if (a.kind === 'fits') {
    const connected = a.loose === 0
    const pct = income > 0 ? Math.round((leftOver / income) * 100) : 0
    return {
      label: isGuest ? 'A first look' : 'All clear',
      note: isGuest ? 'This only covers what you’ve added so far. Bills you haven’t added yet will take from your left over, so a true result needs your full system.' : null,
      headline: isGuest ? 'So far so good.' : 'Your system works.',
      short: savings > 0 ? (
        <>
          Your bills come to <N>{money(bills)}</N> and you plan to save <N>{money(savings)}</N>, so <N>{money(out)}</N> goes out each month. Your <N>{money(income)}</N> income covers it, with <N>{money(leftOver)}</N> left over.{connected && ' Everything is connected.'}
        </>
      ) : (
        <>
          Your bills come to <N>{money(bills)}</N>, which your <N>{money(income)}</N> income covers, with <N>{money(leftOver)}</N> left over.{connected && ' Everything is connected.'}
        </>
      ),
      long: (
        <>
          Your income is <N>{money(income)}</N> a month. Your bills come to <N>{money(bills)}</N>{savings > 0 && <> and you put <N>{money(savings)}</N> into savings</>}, which leaves <N>{money(leftOver)}</N>, about {pct}% of your income, as breathing room. {connected && 'Every card is connected, so every dollar has a job. '}That doesn’t make it the best plan for you, because only you know your goals, but it holds together.
        </>
      ),
    }
  }

  return {
    label: 'Not yet',
    note: null,
    headline: 'Not enough to read yet.',
    short: <>Results need an income and something going out, such as a bill or a saving. Add them and run the system again.</>,
    long: null,
  }
}

// When a run opens this tab, it plays an intro: a blank page, then Goldie and
// her voice, then the top issue, and then the top springs up the page while the
// rest fades in. Each step starts this many ms after the tab opens (the sidebar
// slides in during the first one).
const INTRO_AT = { goldie: 700, issue: 2300, done: 4300 }
const SPRING = 'cubic-bezier(0.34, 1.56, 0.64, 1)' // overshoots a little, then settles
type IntroPhase = 'blank' | 'goldie' | 'issue' | 'done'

// `introPending` is true from a run until the tab opens for it. The intro plays
// then, and only then: the panel tells the page (`setIntroPending(false)`), so
// coming back to the tab, or back from a solution, doesn't replay it.
export default function ResultsPanel({ analysis, isGuest, feedbackOn, onSignUp, onOpenSolution, introPending, setIntroPending }: {
  analysis: Analysis
  isGuest: boolean // a guest's system is partial, so the result is a first look
  feedbackOn: boolean // feedback can be saved (accounts are set up)
  onSignUp: () => void
  onOpenSolution: (id: string) => void
  introPending: boolean
  setIntroPending: (pending: boolean) => void
}) {
  // the longer explanation under the top issue
  const [explainMore, setExplainMore] = useState(false)
  // which feedback prompt to ask, decided when the panel opens (a run opens a new panel)
  const [prompt] = useState(() => (feedbackOn ? resultsPrompt(getFeedbackState()) : null))
  const text = words(analysis, isGuest)

  // decided once, when the panel opens (and skipped with reduced motion)
  const [openedForRun] = useState(introPending)
  const [playIntro] = useState(() => openedForRun && typeof window !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [phase, setPhase] = useState<IntroPhase>(playIntro ? 'blank' : 'done')
  // this run's intro has now been used
  useEffect(() => {
    if (openedForRun) setIntroPending(false)
  }, [openedForRun, setIntroPending])
  useEffect(() => {
    if (!playIntro) return
    const timers = [
      setTimeout(() => setPhase('goldie'), INTRO_AT.goldie),
      setTimeout(() => setPhase('issue'), INTRO_AT.issue),
      setTimeout(() => setPhase('done'), INTRO_AT.done),
    ]
    return () => timers.forEach(clearTimeout)
  }, [playIntro])
  const settled = phase === 'done'

  const { kind, problems, working, solutions } = analysis
  const hasSections = kind !== 'empty'
  const breakdown = [
    { label: 'Income', amount: money(analysis.income) },
    { label: 'Expenses', amount: `−${money(analysis.bills)}` },
    { label: 'Savings', amount: `−${money(analysis.savings)}` },
  ]

  return (
    // bottom padding: the sidebar's scroll area runs 40px past the screen's edge and the fade covers the last 64px
    <div className='relative mt-10 pb-32'>
      {/* Goldie and the top issue. In the intro they sit lower on the page, then spring up into place. */}
      <div
        className={`transition-transform duration-[1000ms] ${settled ? 'translate-y-0' : 'translate-y-[28vh]'}`}
        style={{ transitionTimingFunction: SPRING }}
      >
        {/* Goldie, with a voice animation beside her: she's about to tell you what she found */}
        <div className={`flex items-center gap-3 transition-opacity duration-700 ${phase === 'blank' ? 'opacity-0' : 'opacity-100'}`}>
          <Goldie size={28} />
          <VoiceBars />
        </div>

        <div className={`transition-opacity duration-700 ${phase === 'blank' || phase === 'goldie' ? 'opacity-0' : 'opacity-100'}`}>
          <p className='mt-6 text-sm font-light font-outfit text-gray-400 dark:text-gray-500'>{text.label}</p>
          <p className='mt-1 text-3xl font-outfit leading-tight text-black dark:text-gray-200'>{text.headline}</p>
        </div>
      </div>

      {/* Everything else fades in once the top has sprung up */}
      <div className={`transition-all duration-700 ${settled ? 'translate-y-0 opacity-100 delay-300' : 'pointer-events-none translate-y-3 opacity-0'}`}>

      {/* The result explained simply, in short lines with the numbers that matter */}
      <div className='mt-3'>
        <p className='text-sm font-light font-outfit leading-relaxed text-gray-500 dark:text-gray-400'>{text.short}</p>

        {/* A longer explanation, on request */}
        {text.long && (
          <>
            <button
              type='button'
              onClick={() => setExplainMore(open => !open)}
              aria-expanded={explainMore}
              className='mt-3 flex items-center gap-1 text-sm font-light font-outfit text-gray-400 dark:text-gray-500 transition-colors hover:text-black dark:hover:text-gray-200 cursor-pointer'
            >
              {explainMore ? 'Show less' : 'Explain more'}
              <i className={`bx bx-chevron-down text-lg transition-transform ${explainMore ? 'rotate-180' : ''}`}></i>
            </button>
            {explainMore && <p className='mt-2 text-sm font-light font-outfit leading-relaxed text-gray-500 dark:text-gray-400'>{text.long}</p>}
          </>
        )}
        {text.note && <p className='mt-3 text-sm font-light font-outfit leading-relaxed text-gray-500 dark:text-gray-400'>{text.note}</p>}
      </div>

      {/* A guest: a true result needs the full system, which needs an account */}
      {isGuest && kind !== 'empty' && (
        <div className='mt-4 rounded-xl border border-dashed border-gray-300 dark:border-gray-700 p-4'>
          <p className='text-sm font-outfit text-black dark:text-gray-200'>Want a true result?</p>
          <p className='mt-1 text-sm font-light font-outfit leading-relaxed text-gray-500 dark:text-gray-400'>Sign up free to add the rest of your system and keep it.</p>
          <button
            type='button'
            onClick={onSignUp}
            className='mt-3 rounded-full bg-black dark:bg-gray-200 dark:text-black px-4 py-2 text-sm font-outfit text-white transition-colors hover:bg-gray-800 dark:hover:bg-white cursor-pointer'
          >
            Sign up free
          </button>
        </div>
      )}

      {hasSections && (
        <>
          <div className='mt-8 border-t border-dashed border-gray-300 dark:border-gray-700' />

          {/* It adds up: what's working */}
          {working.length > 0 && (
            <>
              <p className='mt-8 text-2xl font-outfit leading-tight text-black dark:text-gray-200'>{isGuest ? 'Here’s what’s working so far.' : 'Here’s what’s working.'}</p>
              <p className='mt-1 text-sm font-light font-outfit text-gray-400 dark:text-gray-500'>What holds your system up.</p>
              <div className='mt-3 flex flex-col gap-3'>
                {working.map(finding => <FindingCard key={finding.name} finding={finding} />)}
              </div>
            </>
          )}

          {/* It doesn't add up: light fixes. Each shows its suggested edit on the grid and its details here */}
          {solutions.length > 0 && (
            <>
              <p className='mt-8 text-2xl font-outfit leading-tight text-black dark:text-gray-200'>Your fix is in.</p>
              <p className='mt-1 text-sm font-light font-outfit text-gray-400 dark:text-gray-500'>Pick one to see it on your grid.</p>
              <div className='mt-3 flex flex-col gap-2'>
                {solutions.map(solution => (
                  <SolutionTab key={solution.id} solution={solution} onOpen={() => onOpenSolution(solution.id)} />
                ))}
              </div>
            </>
          )}

          {/* What's pulling on the plan, most serious first (up to three) */}
          {problems.length > 0 && (
            <>
              <p className={`${working.length > 0 || solutions.length > 0 ? 'mt-10' : 'mt-8'} text-2xl font-outfit leading-tight text-black dark:text-gray-200`}>
                {kind === 'fits' ? 'Worth a look.' : 'Here’s what’s behind it.'}
              </p>
              <p className='mt-1 text-sm font-light font-outfit text-gray-400 dark:text-gray-500'>
                {kind === 'fits' ? 'A few things you may want to know about.' : 'What pulls the most from your income.'}
              </p>
              <div className='mt-3 flex flex-col gap-3'>
                {problems.map(finding => <FindingCard key={finding.name} finding={finding} />)}
              </div>
            </>
          )}

          <p className='mt-10 text-2xl font-outfit leading-tight text-black dark:text-gray-200'>Here’s your month in numbers.</p>
          <p className='mt-1 text-sm font-light font-outfit text-gray-400 dark:text-gray-500'>What comes in and where it goes.</p>
          <table className='mt-3 w-full text-xs font-jetbrains-mono'>
            <thead>
              <tr className='border-b border-gray-200 dark:border-gray-800 text-gray-400 dark:text-gray-500'>
                <th className='pb-2 text-left font-extralight'>Each month</th>
                <th className='pb-2 text-right font-extralight'>Amount</th>
              </tr>
            </thead>
            <tbody className='divide-y divide-gray-100 dark:divide-gray-800'>
              {breakdown.map(row => (
                <tr key={row.label}>
                  <td className='py-1.5 font-extralight text-gray-600 dark:text-gray-300'>{row.label}</td>
                  <td className='py-1.5 text-right font-sans-flex text-black dark:text-gray-200'>{row.amount}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className='border-t border-gray-200 dark:border-gray-800'>
                <td className='pt-2 font-extralight text-gray-600 dark:text-gray-300'>Left over</td>
                <td className={`pt-2 text-right font-sans-flex ${analysis.leftOver < 0 ? 'text-red-600' : 'text-green-600'}`}>{money(analysis.leftOver)}</td>
              </tr>
            </tfoot>
          </table>

          {/* Feedback: asked once, after a result has been seen */}
          {prompt && (
            <>
              <div className='mt-10 border-t border-dashed border-gray-300 dark:border-gray-700' />
              <div className='mt-8'>
                {prompt === 'verdict' ? (
                  <VerdictPrompt onSend={async data => {
                    markDone('verdict')
                    return sendPrompt('verdict', data, analysis)
                  }} />
                ) : (
                  <WishPrompt onSend={async data => {
                    const ok = await sendPrompt('wish', data, analysis)
                    if (ok) markDone('wish')
                    return ok
                  }} />
                )}
              </div>
            </>
          )}
        </>
      )}

      {/* Always there */}
      {feedbackOn && (
        <div className='mt-8'>
          <FeedbackLink onSend={data => sendPrompt('general', data, analysis)} />
        </div>
      )}
      </div>
    </div>
  )
}
