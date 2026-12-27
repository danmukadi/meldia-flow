import { FindingCard } from '@/components/app/sidebar/ResultsPanel'
import SterlingTalking from '@/components/app/sidebar/SterlingTalking'
import type { Finding } from '@/lib/flow/results'

// A sample of the app's results: Sterling speaking, the top issue, and one concern (the same card as the
// Results tab, without its guide). Dummy numbers.

const CONCERN: Finding = {
  kind: 'Spending', tone: 'expense', name: 'Eating out', tag: 'Warning', big: '$640', unit: 'per month',
  facts: ['13% of income', '$210 over the guide'],
  guideText: '', bar: null, weight: 210,
}

export default function VerdictPreview() {
  return (
    <div className='pointer-events-none w-full max-w-sm select-none'>
      <SterlingTalking />
      <p className='mt-5 text-sm font-light font-outfit text-gray-400'>Top issue</p>
      <p className='mt-1 text-2xl font-outfit leading-tight text-black dark:text-gray-200'>You’re spending $320 more than you earn.</p>
      <div className='mt-4'>
        <FindingCard finding={CONCERN} showGuide={false} />
      </div>
    </div>
  )
}
