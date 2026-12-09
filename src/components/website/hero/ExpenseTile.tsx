import CheckerLoader from '@/components/app/CheckerLoader'
import ConnectorOrb from '@/components/app/income-card/ConnectorOrb'

// A small white tile with rounded corners and a light shadow, wide: a small red "Expense" label in the
// top left corner, and in the top right corner a small animation, like the status strip above the app's
// Command Center: its 8-bit checkerboard diamond, with a red square circling its edge. Under them: the
// expense's name and its price per month. A red connector orb (the dot you pull a line from) sits in
// the bottom right corner.

export default function ExpenseTile({ name = 'Rent', amount = '$1,450', className = '' }: { name?: string; amount?: string; className?: string }) {
  return (
    <div className={`relative w-64 rounded-2xl p-5 bg-white shadow-sm dark:bg-gray-900 dark:shadow-none dark:ring-1 dark:ring-gray-800 ${className}`}>
      {/* the type, in red, and the animation */}
      <div className='flex items-center justify-between'>
        <span className='text-xs font-outfit text-red-500'>Expense</span>
        <CheckerLoader mode='diamond' travel red />
      </div>

      {/* the name, and the price under it, per month */}
      <p className={`mt-1 text-lg font-outfit text-black dark:text-gray-200`}>{name}</p>
      <div className='mt-0.5 flex items-baseline gap-2'>
        <span className={`font-sans-flex text-2xl font-medium tabular-nums tracking-tight text-black dark:text-gray-200`}>{amount}</span>
        <span className='text-sm font-light font-outfit text-gray-500'>per month</span>
      </div>

      {/* the connector (red, an expense's colour), bottom right */}
      <div className='absolute bottom-4 right-4'>
        <ConnectorOrb tone='red' />
      </div>
    </div>
  )
}
