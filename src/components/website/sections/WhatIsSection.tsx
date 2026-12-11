import Link from 'next/link'
import CheckerLoader from '@/components/app/CheckerLoader'
import AppShot from '../AppShot'

// The section under the hero: what Meldia Flow is. Words on the left, and on the right the screenshot of
// the app (public/site_img/hero_img.png), on a white page, between the same page margins as the hero.

// a phrase picked out in gold
const Gold = ({ children }: { children: React.ReactNode }) => <span className='font-normal text-yellow-600 dark:text-yellow-400'>{children}</span>

// the two buttons: under the words side by side with the picture, under the picture when stacked
const Buttons = ({ className }: { className: string }) => (
  <div data-reveal='rise' data-delay='3' className={`flex-wrap items-center gap-3 ${className}`}>
    <Link
      href='/app'
      className='flex items-center gap-2 rounded-full border border-black bg-black px-6 py-3 text-base font-outfit text-white transition-all duration-300 hover:border-yellow-400 hover:shadow-[0_0_16px_rgba(250,204,21,0.6),0_0_36px_rgba(250,204,21,0.3)] dark:border-gray-200 dark:bg-gray-200 dark:text-black dark:hover:border-yellow-400 dark:hover:bg-black dark:hover:text-yellow-100'
    >
      Map your flow, free
      <i className='bx bx-right-arrow-alt text-xl'></i>
    </Link>
    <a
      href='#how'
      className='rounded-full border border-gray-300 px-6 py-3 text-base font-outfit text-gray-700 transition-colors hover:border-black hover:text-black dark:border-gray-500 dark:text-gray-300 dark:hover:border-gray-200 dark:hover:text-white'
    >
      See how it works
    </a>
  </div>
)

// `showImage` off leaves out the screenshot (when it's shown somewhere else, like the hero), and `aside`
// puts something else on the right instead.
export default function WhatIsSection({ showImage = true, aside }: { showImage?: boolean; aside?: React.ReactNode }) {
  return (
    <section id='what' className='relative bg-white py-28 dark:bg-black'>
      {/* lines down the page at the page margins, from the top of this section to its bottom */}
      <div data-reveal='line-y' className='absolute inset-y-0 left-(--page-margin) w-px bg-gray-200 dark:bg-gray-600' aria-hidden='true' />
      <div data-reveal='line-y' className='absolute inset-y-0 right-(--page-margin) w-px bg-gray-200 dark:bg-gray-600' aria-hidden='true' />
      {/* squares where the margin lines cross the hero's base line, at the top of this section */}
      <span data-reveal='pop' className='absolute left-(--page-margin) top-0 z-10 h-2 w-2 -translate-x-1/2 -translate-y-1/2 border border-gray-400 bg-white dark:border-gray-500 dark:bg-black' aria-hidden='true' />
      <span data-reveal='pop' className='absolute right-(--page-margin) top-0 z-10 h-2 w-2 translate-x-1/2 -translate-y-1/2 border border-gray-400 bg-white dark:border-gray-500 dark:bg-black' aria-hidden='true' />

      {/* the content: page margins, plus 3rem of padding between the margin lines and the content */}
      <div className={`grid px-[calc(var(--page-margin)+3rem)] items-center gap-16 max-[1201px]:gap-10 ${showImage || aside ? 'min-[1201px]:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]' : ''}`}>
        {/* the words */}
        <div className={`max-[1201px]:text-center ${showImage || aside ? '' : 'max-w-2xl'}`}>
          <div data-reveal='rise' className='flex items-center gap-3 max-[1201px]:justify-center'>
            <CheckerLoader />
            <p className='text-sm font-jetbrains-mono text-gray-400'>What is Meldia Flow</p>
          </div>
          <h2 data-reveal='rise' data-delay='1' className='mt-3 text-5xl font-outfit leading-[1.1] tracking-tight text-black dark:text-gray-200'>A flowchart for your finances.</h2>
          <div data-reveal='rise' data-delay='2' className='mt-5 flex flex-col gap-3 text-base font-light font-jetbrains-mono leading-relaxed text-gray-500 dark:text-gray-400'>
            <p>
              Most of us know what we earn and spend, but not <Gold>how the two connect</Gold>. Meldia Flow draws that connection: each paycheck, bill and savings goal <Gold>becomes a card</Gold>, and you link them the way your money really moves.
            </p>
            <p>
              Run the system and it <Gold>follows each dollar</Gold> from your paycheck to where it ends up, showing what’s left each week, month and year. If something doesn’t add up, it tells you <Gold>where the money leaks</Gold>.
            </p>
          </div>
          <Buttons className='mt-8 flex max-[1201px]:hidden' />
        </div>

        {/* the app */}
        {showImage && <div data-reveal='rise' data-delay='2' className='min-w-0'><AppShot /></div>}
        {aside && <div className='min-w-0'>{aside}</div>}
        <Buttons className='hidden justify-center max-[1201px]:flex' />
      </div>

      {/* the line under this section, end to end */}
      <div data-reveal='line-x' className='absolute inset-x-0 bottom-0 h-px bg-gray-200 dark:bg-gray-600' aria-hidden='true' />
    </section>
  )
}
