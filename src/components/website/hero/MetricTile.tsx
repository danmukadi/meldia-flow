// A mini white tile (or dark, with `dark`) (rounded, light shadow) with a small gray label and an amount under it: one of an
// income's metrics (take-home, after bills, left over), as a piece of its own.

export default function MetricTile({ label, amount, className = '' }: { label: string; amount: string; className?: string }) {
  return (
    <div className={`rounded-xl px-4 py-2.5 bg-white shadow-sm dark:bg-gray-900 dark:shadow-none dark:ring-1 dark:ring-gray-800 ${className}`}>
      <p className='text-xs font-light font-outfit text-gray-500'>{label}</p>
      <p className={`font-sans-flex text-base font-medium tabular-nums text-black dark:text-gray-200`}>{amount}</p>
    </div>
  )
}
