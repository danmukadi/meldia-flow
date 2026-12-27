import Link from 'next/link'

// What both bars are made of: the one above the hero (TopBar.tsx) and the one that follows down the page (ScrollBar.tsx).
// The footer lists the same links.
export const LINKS = [
  { label: 'How it works', href: '#how' },
  { label: 'Benefits', href: '#benefits' },
  { label: 'Features', href: '#features' },
  { label: 'Examples', href: '#cases' },
  { label: 'Pricing', href: '#pricing' },
]
const focus = 'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#08213D]'

// The logo and name on the left, the links and the button together on the right; the links step aside on small screens.
export default function NavParts() {
  return (
    <>
      <Link href='/' className={`flex shrink-0 items-center gap-2.5 font-medium ${focus}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src='/logo/meldia-flow-logo.svg' alt='' className='h-8 w-auto' />
        Meldia Flow
      </Link>
      <div className='flex items-center gap-7'>
        <nav aria-label='Sections' className='flex items-center gap-7 max-lg:hidden'>
          {LINKS.map(l => <a key={l.href} href={l.href} className={`whitespace-nowrap transition-opacity duration-150 hover:opacity-60 ${focus}`}>{l.label}</a>)}
        </nav>
        <Link href='/app' className='shrink-0 whitespace-nowrap bg-[#08213D] px-4 py-2.5 text-white transition-transform duration-150 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#08213D]'>Open the app</Link>
      </div>
    </>
  )
}
