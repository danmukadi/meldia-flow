'use client'

// The sidebar's Results tab: what the system's run found, worked out from the
// board (src/lib/flow/results.ts; the rules are in docs/results.md). A finished
// run opens the sidebar on this tab.

import { useEffect, useState, type ReactNode } from 'react'
import { formatDollars } from '@/lib/flow/money'
import type { Analysis, Finding, Solution, Tone } from '@/lib/flow/results'
import SterlingTalking from './SterlingTalking'
import ResultsMonth from './ResultsMonth'
import { FeedbackLink, VerdictPrompt, WishPrompt } from '../feedback/FeedbackPrompts'
import { sendPrompt } from '../feedback/sendFeedback'
import { getFeedbackState, markDone, resultsPrompt } from '@/hooks/feedbackStore'
import PixelCue, { type PixelShape } from './PixelCue'

const money = formatDollars

// The little 8-bit animation on each solution, by the kind of card it changes.
const SHAPE: Record<Solution['target'], PixelShape> = { saving: 'row', expense: 'square', group: 'square', income: 'column' }

const quiet = 'text-gray-500 dark:text-gray-400'
const small = `font-jetbrains-mono text-xs font-extralight ${quiet}`

// One way to close the gap, and how much of it that closes
function Fix({ solution, gap, onOpen }: { solution: Solution; gap: number; onOpen: () => void }) {
  const [active, setActive] = useState(false)
  const all = solution.closes >= gap - 0.5
  return (
    <li>
      <button
        type='button'
        onClick={onOpen}
        onMouseEnter={() => setActive(true)}
        onMouseLeave={() => setActive(false)}
        onFocus={() => setActive(true)}
        onBlur={() => setActive(false)}
        className='-mx-3 flex w-[calc(100%+1.5rem)] cursor-pointer items-center gap-4 rounded-lg px-3 py-3.5 text-left transition-colors hover:bg-gray-100 dark:hover:bg-gray-800'
      >
        <span className='flex w-6 shrink-0 justify-center'><PixelCue shape={SHAPE[solution.target]} glow={active} /></span>
        <span className='min-w-0 flex-1'>
          <span className='block text-pretty font-outfit text-base leading-snug'>{solution.button}</span>
          <span className={`mt-0.5 block ${small}`}>{all ? 'Closes the whole gap' : `Closes ${money(solution.closes)} of ${money(gap)}`}</span>
        </span>
        <i className={`bx bx-chevron-right text-xl transition-colors ${active ? '' : 'text-gray-400 dark:text-gray-500'}`}></i>
      </button>
    </li>
  )
}

// The type label's color, by the kind of card it's about (as on the grid).
const TONE_COLOR: Record<Tone, string> = { income: 'text-green-600', expense: 'text-red-500', saving: 'text-blue', system: 'text-yellow-500' }
const DOT_STYLE: Record<Finding['tag'], string> = { Warning: 'bg-amber-500', Notice: 'bg-gray-400', Good: 'bg-green-500' }
const BAR_STYLE: Record<Finding['tag'], string> = { Warning: 'bg-amber-400', Notice: 'bg-gray-400', Good: 'bg-green-500' }

// A finding, laid out like the cards on the grid (the website's sample uses it; the results list them as rows, below).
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

// One finding, as a line in a list: how much, against its usual guide
function Row({ finding: { name, big, unit, facts, guideText, bar, tag } }: { finding: Finding }) {
  return (
    <li className='py-4'>
      <p className='flex items-baseline justify-between gap-4 font-outfit text-base'>
        {name}
        <span className='font-sans-flex text-xl tabular-nums'>{big}</span>
      </p>
      {bar && (
        <div className='relative my-2.5 h-1.5 bg-gray-100 dark:bg-gray-800' aria-hidden>
          <div className={`h-full ${BAR_STYLE[tag]}`} style={{ width: `${Math.min(100, (bar.share / bar.scaleMax) * 100)}%` }} />
          <div className='absolute -top-1 h-3.5 w-px bg-black dark:bg-gray-200' style={{ left: `${(bar.guide / bar.scaleMax) * 100}%` }} />
        </div>
      )}
      <p className={`font-outfit text-sm font-light leading-relaxed ${quiet}`}>
        {bar ? facts[0] : `${unit[0].toUpperCase()}${unit.slice(1)}. ${facts[0]}`}
        {bar && <>. Usual guide: {guideText[0].toLowerCase() + guideText.slice(1).replace(/\.$/, '')}.</>}
        {!bar && '.'}
      </p>
    </li>
  )
}

function Section({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section className='mt-10'>
      <h3 className='font-outfit text-xl leading-tight'>{title}</h3>
      {note && <p className={`mt-1 font-outfit text-sm font-light ${quiet}`}>{note}</p>}
      <ul className='mt-3 divide-y divide-gray-200 border-y border-gray-200 dark:divide-gray-800 dark:border-gray-800'>{children}</ul>
    </section>
  )
}

// A number picked out in the text.
const N = ({ children }: { children: ReactNode }) => <span className='font-normal text-black dark:text-gray-200'>{children}</span>

// What to say about the run: the label and headline at the top, and a longer
// explanation on request. The numbers come from the analysis.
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
      long: (
        <>
          Your income is <N>{money(income)}</N> a month. Your bills come to <N>{money(bills)}</N>{savings > 0 && <> and you put <N>{money(savings)}</N> into savings</>}, which leaves <N>{money(leftOver)}</N>, about {pct}% of your income, as breathing room. {connected && 'Every card is connected, so every dollar has a job. '}That doesn’t make it the best plan for you, because only you know your goals, but it holds together.
        </>
      ),
    }
  }

  return {
    label: 'Not yet',
    note: 'Results need an income and something going out, such as a bill or a saving. Add them and run the system again.',
    headline: 'Not enough to read yet.',
    long: null,
  }
}

// When a run opens this tab, it plays an intro: a blank page, then Sterling and
// his voice, then the top issue, and then the top springs up the page while the
// rest fades in. Each step starts this many ms after the tab opens (the sidebar
// slides in during the first one).
const INTRO_AT = { sterling: 700, issue: 2300, done: 4300 }
const SPRING = 'cubic-bezier(0.34, 1.56, 0.64, 1)' // overshoots a little, then settles
type IntroPhase = 'blank' | 'sterling' | 'issue' | 'done'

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
      setTimeout(() => setPhase('sterling'), INTRO_AT.sterling),
      setTimeout(() => setPhase('issue'), INTRO_AT.issue),
      setTimeout(() => setPhase('done'), INTRO_AT.done),
    ]
    return () => timers.forEach(clearTimeout)
  }, [playIntro])
  const settled = phase === 'done'

  const { kind, problems, working, solutions } = analysis
  const hasSections = kind !== 'empty'

  return (
    // bottom padding: the sidebar's scroll area runs 40px past the screen's edge and the fade covers the last 64px
    <div className='relative mt-10 pb-32 text-black dark:text-gray-200'>
      {/* Sterling and the top issue. In the intro they sit lower on the page, then spring up into place. */}
      <div
        className={`transition-transform duration-[1000ms] ${settled ? 'translate-y-0' : 'translate-y-[28vh]'}`}
        style={{ transitionTimingFunction: SPRING }}
      >
        {/* Sterling thinks, then tells you what he found */}
        <div className={`transition-opacity duration-700 ${phase === 'blank' ? 'opacity-0' : 'opacity-100'}`}>
          <SterlingTalking thinking={phase === 'blank' || phase === 'sterling'} />
        </div>

        <div className={`transition-opacity duration-700 ${phase === 'blank' || phase === 'sterling' ? 'opacity-0' : 'opacity-100'}`}>
          <p className={`mt-6 text-sm font-light font-outfit ${quiet}`}>{text.label}</p>
          <h2 className='mt-1 text-balance text-3xl font-outfit leading-tight'>{text.headline}</h2>
        </div>
      </div>

      {/* Everything else fades in once the top has sprung up */}
      <div className={`transition-all duration-700 ${settled ? 'translate-y-0 opacity-100 delay-300' : 'pointer-events-none translate-y-3 opacity-0'}`}>

      {!hasSections && <p className={`mt-3 text-pretty font-outfit text-sm font-light leading-relaxed ${quiet}`}>{text.note}</p>}

      {hasSections && (
        <>
          <div className='mt-8'><ResultsMonth analysis={analysis} /></div>

          {/* A longer explanation, on request */}
          <button
            type='button'
            onClick={() => setExplainMore(open => !open)}
            aria-expanded={explainMore}
            className={`mt-5 flex cursor-pointer items-center gap-1 font-outfit text-sm font-light transition-colors hover:text-black dark:hover:text-gray-200 ${quiet}`}
          >
            {explainMore ? 'Show less' : 'Explain this'}
            <i className={`bx bx-chevron-down text-lg transition-transform ${explainMore ? 'rotate-180' : ''}`}></i>
          </button>
          {explainMore && <p className={`mt-2 text-pretty font-outfit text-sm font-light leading-relaxed ${quiet}`}>{text.long}</p>}

          {/* It doesn't add up: light fixes. Each shows its suggested edit on the grid and its details here */}
          {solutions.length > 0 && (
            <Section title={['A way to close it', 'Two ways to close it', 'Three ways to close it'][solutions.length - 1]} note='Pick one to see it on your grid.'>
              {solutions.map(solution => <Fix key={solution.id} solution={solution} gap={-analysis.leftOver} onOpen={() => onOpenSolution(solution.id)} />)}
            </Section>
          )}

          {/* It adds up: what's working */}
          {working.length > 0 && (
            <Section title={isGuest ? 'What’s working so far' : 'What’s working'} note='Percentages are shares of your income.'>
              {working.map(finding => <Row key={finding.name} finding={finding} />)}
            </Section>
          )}

          {/* What's pulling on the plan, most serious first (up to three) */}
          {problems.length > 0 && (
            <Section title={kind === 'fits' ? 'Worth a look' : 'What’s behind it'} note={kind === 'fits' ? undefined : 'What takes the most of your income.'}>
              {problems.map(finding => <Row key={finding.name} finding={finding} />)}
            </Section>
          )}

          {/* A guest: a true result needs the full system, which needs an account */}
          {isGuest && (
            <div className='mt-10'>
              <h3 className='font-outfit text-xl leading-tight'>Want a true result?</h3>
              <p className={`mt-1 text-pretty font-outfit text-sm font-light leading-relaxed ${quiet}`}>{text.note} Sign up free to add the rest and keep it.</p>
              <button
                type='button'
                onClick={onSignUp}
                className='mt-4 cursor-pointer rounded-full bg-black px-4 py-2 font-outfit text-sm text-white transition-colors hover:bg-gray-800 dark:bg-gray-200 dark:text-black dark:hover:bg-white'
              >
                Sign up free
              </button>
            </div>
          )}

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
        <div className='-mx-3 mt-8'>
          <FeedbackLink onSend={data => sendPrompt('general', data, analysis)} />
        </div>
      )}
      </div>
    </div>
  )
}
