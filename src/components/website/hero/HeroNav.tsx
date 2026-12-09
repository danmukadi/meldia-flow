import Link from 'next/link'
import ThemeToggle from '../ThemeToggle'

// The homepage's top bar, not fixed (it scrolls away with the page), light or dark with the page (`dark:` styles): the logo, a couple of links, the dark mode switch and the way into the
// app, with the same side padding as the hero's picture. (Each link goes to its section on the page.)

const LINKS = [
  { label: 'What is Flow', href: '#what' },
  { label: 'Benefits', href: '#benefits' },
  { label: 'How it works', href: '#how' },
  { label: 'Features', href: '#features' },
  { label: 'Proof', href: '#proof' },
  { label: 'Pricing', href: '#pricing' },
]

export default function HeroNav() {
  return (
    <nav className='absolute inset-x-0 top-0 z-20 flex h-[4.5rem] justify-center'>
      {/* 23rem in from each side (the 20rem margin plus 3rem of padding) of the window, so the logo lines up with its left edge and the button with its right */}
      <div className='mx-[23rem] flex w-full items-center justify-between'>
      <Link href='/' aria-label='Meldia Flow'>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src='/logo/meldia-flow-logo.svg' alt='Meldia Flow' className='h-9 w-auto' />
      </Link>

      <div className='flex items-center gap-5 whitespace-nowrap'>
        {LINKS.map(link => (
          <a key={link.href} href={link.href} className='text-sm font-outfit text-gray-500 transition-colors hover:text-black dark:text-gray-400 dark:hover:text-white'>
            {link.label}
          </a>
        ))}
        <ThemeToggle />
        <Link href='/app' className='rounded-full bg-black px-5 py-2 text-sm font-outfit text-white transition-colors hover:bg-gray-800 dark:bg-gray-200 dark:text-black dark:hover:bg-white'>
          Open the app
        </Link>
      </div>
      </div>
    </nav>
  )
}
