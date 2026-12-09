import { notFound } from 'next/navigation'
import { FindingCard } from '@/components/app/sidebar/ResultsPanel'
import type { Finding } from '@/lib/flow/results'
import ExpenseTile from '@/components/website/hero/ExpenseTile'
import IncomeTile from '@/components/website/hero/IncomeTile'
import TopIssueTile from '@/components/website/hero/TopIssueTile'
import MetricTile from '@/components/website/hero/MetricTile'
import HomeTheme from '@/components/website/HomeTheme'
import HeroNav from '@/components/website/hero/HeroNav'
import HeroText from '@/components/website/hero/HeroText'
import PieceLink from '@/components/website/hero/PieceLink'
import SystemSquare from '@/components/website/hero/SystemSquare'
import HowItWorksSection from '@/components/website/sections/HowItWorksSection'
import WhatIsSection from '@/components/website/sections/WhatIsSection'

// A second design page for the homepage (outside the website layout, so no header or footer yet), next
// to /test-home. The page is dark (with a fine grain on the hero) or light, with the switch in the navbar; the navbar and two lines at the 20rem margins; the
// words are at the top left, and inside the margins on the right is a connected system: the income, its
// metrics, a system box, "Top issue" tiles, the rent expense and two example results, joined by lines.
// Each piece sits where it was dragged to (its offset from the page's own layout is written in below);
// nothing here can be dragged any more.
// example results, the same cards as the app's Results tab (dummy numbers)
// the income's metrics, each as a mini tile of its own
const METRICS = [
  { id: 'take-home', label: 'Take-home', amount: '$3,840' },
  { id: 'after-bills', label: 'After bills', amount: '$1,820' },
  { id: 'left-over', label: 'Left over', amount: '$910' },
]

// a second example result, to go with a second expense
const GROCERIES: Finding = {
  kind: 'Spending', tone: 'expense', name: 'Groceries', tag: 'Notice', big: '$420', unit: 'per month',
  facts: ['9% of income'],
  guideText: 'Most people keep this near 10% of income.',
  bar: { share: 9, guide: 10, scaleMax: 20 }, weight: 0,
}

const EXAMPLES: Finding[] = [
  {
    kind: 'Spending', tone: 'expense', name: 'Eating out', tag: 'Warning', big: '$640', unit: 'per month',
    facts: ['13% of income', '$210 over the guide'],
    guideText: 'Most people keep this near 9% of income.',
    bar: { share: 13, guide: 9, scaleMax: 20 }, weight: 210,
  },
]

// A fine grain over the black hero (a small noise picture, tiled).
const NOISE = `url("data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>",
)}")`

const Page = () => {
  // design playground: only while developing (npm run dev); a 404 in production
  if (process.env.NODE_ENV === 'production') notFound()
  return (
    <HomeTheme>
    <div className='relative isolate flex h-screen flex-col overflow-hidden bg-white dark:bg-black'>
      {/* the lines down the hero at the 20rem margins, end to end */}
      <div className='absolute inset-y-0 left-80 w-px bg-gray-200 dark:bg-gray-600' />
      <div className='absolute inset-y-0 right-80 w-px bg-gray-200 dark:bg-gray-600' />

      <HeroNav />
      {/* the line that closes off the navbar, end to end */}
      <div className='absolute inset-x-0 top-[4.5rem] h-px bg-gray-200 dark:bg-gray-600' />

      {/* and the line at the base of the hero, end to end */}
      <div className='absolute inset-x-0 bottom-0 h-px bg-gray-200 dark:bg-gray-600' />

      {/* gold lines (a system's colour) from the bottom of the connected system down to the top of both "Top issue" tiles, the rent expense and the groceries spending card */}
      <PieceLink from='take-home' to='top-issue' fromEdge='bottom' toEdge='top' />
      <PieceLink from='take-home' to='top-issue-left' fromEdge='bottom' toEdge='top' />
      <PieceLink from='take-home' to='expense' fromEdge='bottom' toEdge='top' />
      <PieceLink from='take-home' to='groceries-result' fromEdge='bottom' toEdge='top' />

      {/* a green line from the top of the income to the bottom of its take-home metric */}
      <PieceLink from='income' to='take-home' fromEdge='top' toEdge='bottom' color='#22c55e' />

      {/* green lines from the bottom of the income down to the top of the "Top issue" tile, the "After bills" metric and the spending card */}
      <PieceLink from='income' to='top-issue' fromEdge='bottom' toEdge='top' color='#22c55e' />
      <PieceLink from='income' to='after-bills' fromEdge='bottom' toEdge='top' color='#22c55e' />
      <PieceLink from='income' to='result-1' fromEdge='bottom' toEdge='top' color='#22c55e' />

      {/* the expense tile, bottom left (the same left edge as the logo) */}
      <div className='pointer-events-none absolute inset-x-80 bottom-10 flex items-center gap-24'>
        <div data-piece='expense' className='w-fit' style={{ transform: 'translate(966px, -65px)' }}>
          <ExpenseTile />
        </div>
      </div>

      {/* the income tile, bottom right (the same right edge as the navbar's button) */}
      <div className='pointer-events-none absolute inset-x-80 bottom-10 flex items-center justify-end gap-6 pr-12'>
        <div className='flex flex-col gap-3'>
          {METRICS.map(metric => metric.id === 'take-home' ? (
            // take-home is a wider "System creation" box; an invisible tile keeps its place in the column
            <div key={metric.id} className='relative'>
              <MetricTile label={metric.label} amount={metric.amount} className='invisible' />
              <div className='absolute left-0 top-0'>
                <div data-piece='take-home' className='w-fit' style={{ transform: 'translate(41px, -588px)' }}>
                  <SystemSquare wide />
                </div>
              </div>
            </div>
          ) : metric.id === 'after-bills' ? (
            <div key={metric.id} data-piece='after-bills' className='w-fit' style={{ transform: 'translate(220px, -296px)' }}>
              <MetricTile label={metric.label} amount={metric.amount} />
            </div>
          ) : (
            // not shown (left out), but it keeps the column's size so the others stay where they are
            <MetricTile key={metric.id} label={metric.label} amount={metric.amount} className='invisible' />
          ))}
        </div>
        <div data-piece='income' className='w-fit' style={{ transform: 'translate(-193px, -295px)' }}>
          <IncomeTile />
        </div>
      </div>

      {/* a "Top issue" tile, on the right */}
      <div className='pointer-events-none absolute inset-x-80 top-[22rem] flex justify-end pr-12'>
        <div data-piece='top-issue' className='w-fit' style={{ transform: 'translate(-409px, 48px)' }}>
          <TopIssueTile />
        </div>
      </div>

      {/* example results from the app's Results tab, on the right */}
      <div className='pointer-events-none absolute inset-x-80 top-32 flex justify-end pr-12'>
        <div className='flex w-80 flex-col gap-4'>
          {EXAMPLES.map(finding => (
            <div key={finding.name} data-piece='result-1' style={{ transform: 'translate(-432px, 703px)' }}>
              <FindingCard finding={finding} showGuide={false} />
            </div>
          ))}
        </div>
      </div>

      {/* on the left: another "Top issue" tile */}
      <div className='pointer-events-none absolute inset-x-80 top-[26rem]'>
        <div data-piece='top-issue-left' className='w-fit' style={{ transform: 'translate(462px, 226px)' }}>
          <TopIssueTile>Your plan is $200 more than you earn.</TopIssueTile>
        </div>
      </div>

      {/* another example result, on the left */}
      <div className='pointer-events-none absolute inset-x-80 top-[33rem]'>
        <div data-piece='groceries-result' className='w-80' style={{ transform: 'translate(184px, 307px)' }}>
          <FindingCard finding={GROCERIES} showGuide={false} />
        </div>
      </div>

      {/* the hero's words, at the top left: inside the left margin line (20rem, plus 3rem of padding), under the navbar */}
      <section className='flex flex-1 items-start justify-start pl-[23rem] pr-10 pt-[7.5rem]'>
        <HeroText />
      </section>

      {/* the grain, over everything */}
      <div className='pointer-events-none absolute inset-0 z-[5000] hidden opacity-[0.16] mix-blend-screen dark:block' style={{ backgroundImage: NOISE, backgroundSize: '220px 220px' }} aria-hidden='true' />
    </div>

    {/* under the hero: what Meldia Flow is */}
    <WhatIsSection />

    {/* and under that: how it works */}
    <HowItWorksSection />
    </HomeTheme>
  )
}

export default Page
