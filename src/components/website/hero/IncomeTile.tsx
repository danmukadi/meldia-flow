import CheckerLoader from '@/components/app/CheckerLoader'
import ConnectorOrb from '@/components/app/income-card/ConnectorOrb'

// A small white tile (or dark, with `dark`) like the expense tile, for an income, a little like the app's income card: a small
// green "Income" label in the top left and a green 8-bit diamond animation in the top right; under them
// the income's name and what comes in per month (its metrics are separate mini tiles, see MetricTile). The connector orb (the dot you pull a line from) sits in the bottom right corner.

export default function IncomeTile({ className = '' }: { className?: string }) {
  return (
    <div className={`relative w-64 rounded-2xl p-5 bg-white shadow-sm dark:bg-gray-900 dark:shadow-none dark:ring-1 dark:ring-gray-800 ${className}`}>
      {/* the type, in green, and the animation */}
      <div className='flex items-center justify-between'>
        <span className='text-xs font-outfit text-green-600'>Income</span>
        <CheckerLoader mode='diamond' travel green />
      </div>

      {/* the name, and what comes in per month */}
      <p className={`mt-1 text-lg font-outfit text-black dark:text-gray-200`}>Meldia LLC</p>
      <div className='mt-0.5 flex items-baseline gap-2'>
        <span className={`font-sans-flex text-2xl font-medium tabular-nums tracking-tight text-black dark:text-gray-200`}>$4,800</span>
        <span className='text-sm font-light font-outfit text-gray-500'>per month</span>
      </div>

      {/* the connector, bottom right */}
      <div className='absolute bottom-4 right-4'>
        <ConnectorOrb />
      </div>
    </div>
  )
}
