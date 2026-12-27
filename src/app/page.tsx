import type { Metadata } from 'next'
import Link from 'next/link'
import Cases from '@/components/website/home/Cases'
import Banner from '@/components/website/home/Banner'
import Benefits from '@/components/website/home/Benefits'
import DotPlane from '@/components/website/home/DotPlane'
import Features from '@/components/website/home/Features'
import Footer from '@/components/website/home/Footer'
import LastCall from '@/components/website/home/LastCall'
import Opening from '@/components/website/home/Opening'
import Pricing from '@/components/website/home/Pricing'
import Simulation from '@/components/website/home/Simulation'
import TopBar from '@/components/website/home/TopBar'
import WhatIs from '@/components/website/home/WhatIs'
import { PRICING } from '@/lib/pricing'
import { SITE } from '@/lib/site'

// The homepage. It sits outside the (website) layout because it has its own navbar and footer. Its parts are in
// src/components/website/home.
//
// Top to bottom: the banner, the top bar and the hero, what Meldia Flow is, How it works, Benefits, Features, example
// cases, Pricing, a last call to action and the footer. Square corners everywhere, except on the app's own cards.

export const metadata: Metadata = {
  title: { absolute: 'Cash Flow Flowchart for Your Personal Finances | Meldia Flow' },
  alternates: { canonical: '/' },
}

// What the page is about, spelled out for search engines (schema.org). Only what's true and on the page: no ratings.
const offer = (name: string, price: number) => ({ '@type': 'Offer', name, price, priceCurrency: PRICING.currency })
const ABOUT = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'Meldia Flow',
  url: `${SITE}/`,
  description: 'A flowchart for your finances: map your income, bills and savings on one board and see where your money goes.',
  applicationCategory: 'FinanceApplication',
  operatingSystem: 'Any, in a web browser on a laptop or desktop',
  offers: [offer('Free', 0), offer('Monthly', PRICING.monthly.price), offer('Yearly', PRICING.yearly.price)],
  publisher: { '@type': 'Organization', name: 'Meldia LLC', url: 'https://www.meldia.app' },
}

// the panel's corners are cut off at an angle
const CUT = '1.5rem'
const corners = `polygon(${CUT} 0, calc(100% - ${CUT}) 0, 100% ${CUT}, 100% calc(100% - ${CUT}), calc(100% - ${CUT}) 100%, ${CUT} 100%, 0 calc(100% - ${CUT}), 0 ${CUT})`

// The words rise into place one after another as soon as the page is there; the plane arrives in the space between them.
const ARRIVE = 'transition-[opacity,translate] duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] starting:translate-y-3 starting:opacity-0 motion-reduce:transition-none'
const BUTTON = 'pointer-events-auto border px-2.5 py-3.5 sm:px-6 sm:py-3.5 transition-[transform,border-color] duration-150 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2A2205]'

export default function HomePage() {
  return (
    <>
    <Opening />
    <script type='application/ld+json' dangerouslySetInnerHTML={{ __html: JSON.stringify(ABOUT).replace(/</g, '\\u003c') }} />
    {/* a link to a section stops short of the top, where the bar is (! as globals.css sets its own) */}
    <main className='min-h-svh bg-white [&_section]:scroll-mt-14!'>
      {/* the banner, the bar and the panel fill the first screen together */}
      <div className='flex h-svh min-h-[34rem] flex-col'>
      <Banner />
      <section className='flex min-h-0 flex-1 flex-col px-4 pb-4 sm:px-8 sm:pb-8'>
        <TopBar />
        <div data-hero className='relative min-h-0 flex-1 bg-[#FDF1C9]' style={{ clipPath: corners }}>
          <DotPlane className='h-full w-full' />
          {/* the title above the plane, the rest below it; the pointer passes through to the plane, except on the button */}
          <div className='pointer-events-none absolute inset-0 flex flex-col items-center px-4 pb-[clamp(1.25rem,4svh,2.5rem)] sm:px-6 pt-[clamp(1.25rem,4svh,2.75rem)] sm:pb-[clamp(4rem,12svh,7rem)] text-center text-[#2A2205]'>
            <p className={`${ARRIVE} mb-2.5 font-geist-mono text-xs leading-4 text-[#2A2205]/70`}>Powered by Meldia</p>
            <h1 data-above className={`${ARRIVE} font-sans text-[clamp(1.875rem,4.2vw,3.75rem)] font-medium leading-[1.05] tracking-[-0.03em]`}>
              <span className='block'>Map your money.</span>{' '}
              <span className='block'>See why it runs out.</span>
            </h1>
            <p data-below className={`${ARRIVE} delay-150 mt-auto max-w-[34rem] text-pretty font-sans text-sm leading-relaxed text-[#2A2205]/75 sm:text-base lg:text-lg`}>Turn “I just put money here” into a clear flowchart of your cash flow, and find the leaks you didn’t know you had.</p>
            <div className={`${ARRIVE} delay-300 mt-4 flex flex-wrap justify-center gap-2 font-geist-mono text-xs sm:mt-6 sm:gap-3 sm:text-sm`}>
              <Link href='/app' className={`${BUTTON} border-[#2A2205] bg-[#2A2205] text-white`}>Map your flow, free</Link>
              <a href='#how' className={`${BUTTON} border-[#2A2205]/40 hover:border-[#2A2205]`}>See how it works</a>
            </div>
          </div>
        </div>
      </section>
      </div>

      <WhatIs />

      <Simulation />
      <Benefits />
      <Features />
      <Cases />
      <Pricing />
      <LastCall />
    </main>
    <Footer />
    </>
  )
}
