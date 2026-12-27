import Link from 'next/link'
import NavMenu from '../NavMenu'
import ThemeToggle from '../ThemeToggle'

// The homepage's top bar, not fixed (it scrolls away with the page), light or dark with the page (`dark:` styles): the logo, a couple of links, the dark mode switch and the way into the
// app, with the same side padding as the hero's picture. (Each link goes to its section on the page.)
// At 1200px wide and below the links move into a hamburger (NavMenu); the logo, switch and button stay. At 500px and below the
// switch moves into the hamburger too, and at 425px and below so does "Open the app".

const LINKS = [
  { label: 'What is Flow', href: '#what' },
  { label: 'Benefits', href: '#benefits' },
  { label: 'How it works', href: '#how' },
  { label: 'Features', href: '#features' },
  { label: 'Examples', href: '#cases' },
  { label: 'Pricing', href: '#pricing' },
]

// `from` is '/' on other pages, so the section links lead back to the homepage.
export default function HeroNav({ from = '' }: { from?: string }) {
  const links = LINKS.map(link => ({ ...link, href: from + link.href }))
  return (
    <nav className='absolute inset-x-0 top-0 z-20 flex h-[4.5rem] justify-center'>
      {/* The margin plus 3rem in from each side (the page margin plus 3rem of padding) of the window, so the logo lines up with its left edge and the button with its right */}
      <div className='mx-[calc(var(--page-margin)+3rem)] flex w-full items-center justify-between'>
      <Link href='/' aria-label='Meldia Flow'>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src='/logo/meldia-flow-logo.svg' alt='Meldia Flow' className='h-9 w-auto' />
      </Link>

      <div className='flex items-center gap-5 whitespace-nowrap'>
        <div className='flex items-center gap-5 max-[1201px]:hidden'>
          {links.map(link => (
            <a key={link.href} href={link.href} className='text-sm font-outfit text-gray-500 transition-colors hover:text-black dark:text-gray-400 dark:hover:text-white'>
              {link.label}
            </a>
          ))}
        </div>
        <div className='max-[501px]:hidden'>
          <ThemeToggle />
        </div>
        <Link href='/app' className='max-[426px]:hidden rounded-full bg-black px-5 py-2 text-sm font-outfit text-white transition-colors hover:bg-gray-800 dark:bg-gray-200 dark:text-black dark:hover:bg-white'>
          Open the app
        </Link>
        <NavMenu links={links} />
      </div>
      </div>
    </nav>
  )
}
