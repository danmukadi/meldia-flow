import { notFound } from 'next/navigation'
import HomeTheme from '@/components/website/HomeTheme'
import ScrollReveal from '@/components/website/ScrollReveal'
import StickyNav from '@/components/website/StickyNav'
import HeroBoard from '@/components/website/hero/HeroBoard'
import HeroNav from '@/components/website/hero/HeroNav'
import HeroText from '@/components/website/hero/HeroText'
import CallToActionSection from '@/components/website/sections/CallToActionSection'
import HomeFooter from '@/components/website/sections/HomeFooter'
import BenefitsSection from '@/components/website/sections/BenefitsSection'
import FeaturesSection from '@/components/website/sections/FeaturesSection'
import HowItWorksSection from '@/components/website/sections/HowItWorksSection'
import ProofSection from '@/components/website/sections/ProofSection'
import SubscriptionsSection from '@/components/website/sections/SubscriptionsSection'
import WhatIsSection from '@/components/website/sections/WhatIsSection'

// A page (outside the website layout, so no header or footer) for trying out designs for the homepage.
// The bigger page is next door at /test-home2.
//
// Right now: the earlier hero, on black with a fine grain: the navbar, two lines down the page at the 20rem margins, and the hero's words in the centre, with a whole system of the app's cards under the buttons. Under the hero, a line and the "What is Meldia Flow" section, then the "Benefits" section, then "How it works" with its three steps, then "Features", then "Proof", then "Subscriptions" a last call to action and the footer.

// A fine grain over the page (a small noise picture, tiled).
const NOISE = `url("data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>",
)}")`

const Page = () => {
  // design playground: only while developing (npm run dev); a 404 in production
  if (process.env.NODE_ENV === 'production') notFound()
  return (
    <HomeTheme>
      {/* the navbar that hangs at the top once you scroll */}
      <StickyNav />

      {/* brings the sections in as they're scrolled to */}
      <ScrollReveal>
      {/* one box around the whole page, so the grain covers all of it */}
      <div className='relative'>
      {/* overflow-x-clip, not -hidden: hidden would make the hero its own scrolling box */}
      <div className='relative isolate overflow-x-clip bg-white dark:bg-black'>
        {/* light mode: faint gray dots from the navbar's line down (none in the navbar), fading out toward the bottom */}
        <div
          className='pointer-events-none absolute inset-x-0 bottom-0 top-[4.5rem] -z-10 dark:hidden'
          style={{
            backgroundImage: 'radial-gradient(rgba(107, 114, 128, 0.22) 1px, transparent 1.2px)',
            backgroundSize: '26px 26px',
            maskImage: 'linear-gradient(to bottom, black 0%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to bottom, black 0%, transparent 100%)',
          }}
          aria-hidden='true'
        />
        <HeroNav />
        {/* the line that closes off the navbar, end to end */}
        <div className='load-line-x absolute inset-x-0 top-[4.5rem] h-px bg-gray-200 dark:bg-gray-600' />
        {/* the lines down the page at the 20rem margins, end to end */}
        <div className='load-line-y absolute inset-y-0 left-80 w-px bg-gray-200 dark:bg-gray-600' />
        <div className='load-line-y absolute inset-y-0 right-80 w-px bg-gray-200 dark:bg-gray-600' />

        {/* the words, centred under the navbar, with the system of cards under the buttons */}
        <div className='px-10 pb-16 pt-[9rem]'>
          <div className='mx-auto w-[44rem] min-w-[26rem] max-w-[calc(100%-22rem)]'>
            <HeroText center media={<HeroBoard />} />
          </div>
        </div>

        {/* the line at the base of the hero, end to end */}
        <div className='load-line-x absolute inset-x-0 bottom-0 h-px bg-gray-200 dark:bg-gray-600' />
      </div>

      {/* right under the hero: what Meldia Flow is */}
      <WhatIsSection />

      {/* and under that: the benefits */}
      <BenefitsSection />

      {/* then how it works */}
      <HowItWorksSection />

      {/* then the features */}
      <FeaturesSection />

      {/* then the proof */}
      <ProofSection />

      {/* then the subscriptions */}
      <SubscriptionsSection />

      {/* and one last call to action */}
      <CallToActionSection />

      <HomeFooter />

      {/* the grain, over the whole page (dark mode) */}
      <div className='pointer-events-none absolute inset-0 z-[5000] hidden opacity-[0.16] mix-blend-screen dark:block' style={{ backgroundImage: NOISE, backgroundSize: '220px 220px' }} aria-hidden='true' />
      </div>
      </ScrollReveal>
    </HomeTheme>
  )
}

export default Page
