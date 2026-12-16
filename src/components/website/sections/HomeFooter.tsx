import Link from 'next/link'

// The homepage's footer, between the same margin lines: the logo and a line about the app on the
// left, links on the right, and along the bottom who it's by, with the privacy policy and terms.

const LINKS = [
  { label: 'How it works', href: '#how' },
  { label: 'Features', href: '#features' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'Open the app', href: '/app' },
]

const LEGAL = 'text-xs font-jetbrains-mono text-gray-400 transition-colors hover:text-black dark:text-gray-500 dark:hover:text-white'
const LINK = 'text-sm font-outfit text-gray-500 transition-colors hover:text-black dark:text-gray-400 dark:hover:text-white'

// `from` is '/' on other pages, so the section links lead back to the homepage.
export default function HomeFooter({ from = '' }: { from?: string }) {
  return (
    <footer className='relative bg-white dark:bg-black'>
      {/* lines down the page at the page margins */}
      <div className='absolute inset-y-0 left-(--page-margin) w-px bg-gray-200 dark:bg-gray-600' aria-hidden='true' />
      <div className='absolute inset-y-0 right-(--page-margin) w-px bg-gray-200 dark:bg-gray-600' aria-hidden='true' />

      {/* page margins, plus 3rem of padding */}
      <div className='flex flex-wrap items-start justify-between gap-10 px-[calc(var(--page-margin)+3rem)] py-16'>
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src='/logo/meldia-flow-logo.svg' alt='Meldia Flow' className='h-9 w-auto' />
          <p className='mt-4 max-w-xs text-sm font-light font-jetbrains-mono leading-relaxed text-gray-500 dark:text-gray-400'>
            A flowchart for your finances.
          </p>
        </div>
        <nav aria-label='Footer' className='flex flex-col gap-3'>
          {LINKS.map(link => link.href.startsWith('#')
            ? <a key={link.href} href={from + link.href} className={LINK}>{link.label}</a>
            : <Link key={link.href} href={link.href} className={LINK}>{link.label}</Link>)}
        </nav>
      </div>

      <div className='flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t border-gray-200 px-[calc(var(--page-margin)+3rem)] py-6 dark:border-gray-600'>
        <p className='text-xs font-jetbrains-mono text-gray-400 dark:text-gray-500'>© 2026 Meldia Flow · Powered by Meldia</p>
        <nav aria-label='Legal' className='flex flex-wrap gap-x-6 gap-y-2'>
          <Link href='/privacy' className={LEGAL}>Privacy Policy</Link>
          <Link href='/terms' className={LEGAL}>Terms of Service</Link>
        </nav>
      </div>
    </footer>
  )
}
