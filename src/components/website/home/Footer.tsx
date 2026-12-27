import Link from 'next/link'
import FooterMoney from './FooterMoney'
import { LINKS } from './NavParts'

// The foot of the page, in the banner's deep green so the page ends the way it starts. Its top corners are cut off at an
// angle, and it sits up over the last section so the dotted board shows behind the cuts. The name, what the app is and
// the links on the left, a paper plane and a coin made of dots on the right, and along the bottom who it's by with the
// privacy policy and terms. The links are the navbar's (NavParts.tsx).
const CUT = 'clamp(1.5rem, 4vw, 3.5rem)'
const LINK = 'py-2 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'

export default function Footer() {
  return (
    <footer
      className='relative -mt-14 flex flex-col bg-[#0B6B4F] px-6 pt-16 font-geist-mono text-sm text-white sm:px-12 lg:min-h-[42rem] lg:px-16 lg:pt-24'
      style={{ clipPath: `polygon(${CUT} 0, calc(100% - ${CUT}) 0, 100% ${CUT}, 100% 100%, 0 100%, 0 ${CUT})` }}
    >
      <div className='mx-auto grid w-full max-w-[80rem] flex-1 items-center gap-10 pb-16 lg:grid-cols-2 lg:gap-12 lg:pb-20 xl:grid-cols-[1fr_minmax(0,40rem)]'>
        <div>
          <div className='flex items-center gap-3 text-base font-medium'>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src='/logo/meldia-flow-logo.svg' alt='' className='h-9 w-auto' />
            Meldia Flow
          </div>
          <p className='mt-7 max-w-[16ch] font-outfit text-[clamp(2rem,3.6vw,3.25rem)] font-medium leading-[1.02] tracking-[-0.05em]'>A flowchart for your finances.</p>
          <nav aria-label='Footer' className='mt-8 grid w-fit grid-cols-2 gap-x-12'>
            {LINKS.map(l => <a key={l.href} href={l.href} className={LINK}>{l.label}</a>)}
            <Link href='/app' className={LINK}>Open the app</Link>
          </nav>
        </div>
        <FooterMoney className='w-full max-w-[40rem] justify-self-center' />
      </div>
      <div className='mx-auto flex w-full max-w-[80rem] flex-wrap items-center justify-between gap-x-8 gap-y-1 border-t border-white/25 py-5 text-xs text-white/85'>
        <p>© 2026 Meldia Flow · Powered by Meldia</p>
        <nav aria-label='Legal' className='flex flex-wrap gap-x-6'>
          <Link href='/privacy' className={LINK}>Privacy Policy</Link>
          <Link href='/terms' className={LINK}>Terms of Service</Link>
        </nav>
      </div>
    </footer>
  )
}
