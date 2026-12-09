// A simple mini white tile (or dark, with `dark`) (rounded, light shadow) like the Results tab's top: a small gray "Top issue"
// label with the headline under it.

export default function TopIssueTile({ children = 'You’re spending $640 more than you earn.', className = '' }: { children?: React.ReactNode; className?: string }) {
  return (
    <div className={`w-64 rounded-xl px-4 py-3 bg-white shadow-sm dark:bg-gray-900 dark:shadow-none dark:ring-1 dark:ring-gray-800 ${className}`}>
      <p className='text-xs font-light font-outfit text-gray-400'>Top issue</p>
      <p className={`mt-0.5 text-lg font-outfit leading-tight text-black dark:text-gray-200`}>{children}</p>
    </div>
  )
}
