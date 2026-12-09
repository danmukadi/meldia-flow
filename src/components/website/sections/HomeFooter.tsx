import Link from 'next/link'

// The homepage's footer, between the same 20rem margin lines: the logo and a line about the app on the
// left, links on the right, and who it's by along the bottom.

const LINKS = [
  { label: 'How it works', href: '#how' },
  { label: 'Features', href: '#features' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'Open the app', href: '/app' },
]

const LINK = 'text-sm font-outfit text-gray-500 transition-colors hover:text-black dark:text-gray-400 dark:hover:text-white'

export default function HomeFooter() {
  return (
    <footer className='relative bg-white dark:bg-black'>
      {/* lines down the page at the 20rem margins */}
      <div className='absolute inset-y-0 left-80 w-px bg-gray-200 dark:bg-gray-600' aria-hidden='true' />
      <div className='absolute inset-y-0 right-80 w-px bg-gray-200 dark:bg-gray-600' aria-hidden='true' />

      {/* 20rem margins, plus 3rem of padding */}
      <div className='flex flex-wrap items-start justify-between gap-10 px-[23rem] py-16'>
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src='/logo/meldia-flow-logo.svg' alt='Meldia Flow' className='h-9 w-auto' />
          <p className='mt-4 max-w-xs text-sm font-light font-jetbrains-mono leading-relaxed text-gray-500 dark:text-gray-400'>
            A flowchart for your finances.
          </p>
        </div>
        <nav aria-label='Footer' className='flex flex-col gap-3'>
          {LINKS.map(link => link.href.startsWith('#')
            ? <a key={link.href} href={link.href} className={LINK}>{link.label}</a>
            : <Link key={link.href} href={link.href} className={LINK}>{link.label}</Link>)}
        </nav>
      </div>

      <div className='border-t border-gray-200 px-[23rem] py-6 dark:border-gray-600'>
        <p className='text-xs font-jetbrains-mono text-gray-400 dark:text-gray-500'>© 2026 Meldia Flow · Powered by Meldia</p>
      </div>
    </footer>
  )
}
