import Link from 'next/link'
import { cut } from '@/components/website/home/CutCard'
import EmailLinkForm from './EmailLinkForm'

// The app is for laptops and desktops: the grid needs the room, and a mouse or trackpad. Anything narrower than
// 1280px (the narrowest most laptops are), or touch-only (phones and tablets, a tablet held sideways too), sees a short message instead.
// It's done in CSS, so a window made narrow and wide again keeps what was on the screen.
// The message is in the homepage's look: its pastel gold panel with faint dots and cut corners.

// the same dots as the homepage's Pricing.tsx
const DOTS = { backgroundImage: 'radial-gradient(circle, rgba(120, 90, 0, 0.17) 0.65px, transparent 1.15px)', backgroundSize: '7.2727px 7.2727px' }

export default function DesktopOnly({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className='flex min-h-svh flex-col bg-white px-4 pb-4 font-geist-mono text-sm text-[#2A2205] sm:px-8 sm:pb-8 xl:pointer-fine:hidden'>
        <Link href='/' className='flex w-fit items-center gap-2.5 py-3 font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2A2205]'>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src='/logo/meldia-flow-logo.svg' alt='' className='h-8 w-auto' />
          Meldia Flow
        </Link>
        <main className='flex flex-1 flex-col items-center justify-center bg-[#FDF1C9] px-5 py-14 text-center sm:px-8' style={{ clipPath: cut('1.5rem'), ...DOTS }}>
          <h1 className='max-w-[12em] text-balance font-sans text-[clamp(2rem,5vw,3.25rem)] font-medium leading-[1.05] tracking-[-0.03em]'>Open Meldia Flow on your computer.</h1>
          <p className='mt-4 max-w-[24rem] text-pretty font-sans text-base leading-relaxed text-[#2A2205]/75'>Your board needs a bigger screen and a mouse or trackpad. We’ll email you the link for later.</p>
          <EmailLinkForm />
          <p className='mt-10 text-pretty text-xs leading-relaxed text-[#2A2205]/70'>On a computer already? Make the window wider.</p>
        </main>
      </div>
      <div className='hidden xl:pointer-fine:contents'>{children}</div>
    </>
  )
}
