import Link from 'next/link'
import Sterling from '@/components/app/Sterling'
import RotatingCard from './RotatingCard'

// The last call to action, in two halves: on the left a small label, one line and the way into the app, on the
// right Sterling next to the app's cards, one at a time. Between the same margin lines, closed off by a line. (The squares at its top edge are drawn by the section above.)

export default function CallToActionSection() {
  return (
    <section className='relative bg-white dark:bg-black'>
      {/* lines down the page at the page margins */}
      <div data-reveal='line-y' className='absolute inset-y-0 left-(--page-margin) w-px bg-gray-200 dark:bg-gray-600' aria-hidden='true' />
      <div data-reveal='line-y' className='absolute inset-y-0 right-(--page-margin) w-px bg-gray-200 dark:bg-gray-600' aria-hidden='true' />

      {/* two cells between the margin lines: the words on the left, a picture on the right (just the words at 768px and below) */}
      <div className='mx-(--page-margin) grid grid-cols-2 divide-x divide-gray-200 dark:divide-gray-600 max-[769px]:grid-cols-1 max-[769px]:divide-x-0'>
      <div className='flex flex-col items-start justify-center px-12 py-14'>
        <div data-reveal='rise' className='flex items-center gap-2.5'>
          <span className='h-2.5 w-2.5 bg-mygold' aria-hidden='true' />
          <p className='text-sm font-jetbrains-mono uppercase tracking-widest text-gray-500 dark:text-gray-400'>Get started</p>
        </div>
        <h2 data-reveal='rise' data-delay='1' className='mt-3 max-w-xl text-4xl font-outfit leading-[1.1] tracking-tight text-black dark:text-gray-200'>
          See where your next paycheck is going.
        </h2>
        <p data-reveal='rise' data-delay='2' className='mt-4 max-w-md text-sm font-light font-jetbrains-mono leading-relaxed text-gray-500 dark:text-gray-400'>
          Map it before it lands. It takes a few minutes, and there’s no card to enter.
        </p>
        <div data-reveal='rise' data-delay='3'>
        <Link
          href='/app'
          className='mt-9 flex items-center gap-2 rounded-full border border-black bg-black px-8 py-4 text-lg font-outfit text-white transition-all duration-300 hover:border-yellow-400 hover:shadow-[0_0_16px_rgba(250,204,21,0.6),0_0_36px_rgba(250,204,21,0.3)] dark:border-gray-200 dark:bg-gray-200 dark:text-black dark:hover:border-yellow-400 dark:hover:bg-black dark:hover:text-yellow-100'
        >
          Map your flow, free
          <i className='bx bx-right-arrow-alt text-2xl'></i>
        </Link>
        </div>
      </div>

      {/* Sterling next to the app's cards, which take turns */}
      <div data-reveal='rise' data-delay='2' className='flex min-w-0 items-center justify-center gap-6 px-12 py-10 max-[769px]:hidden'>
        <Sterling size={36} />
        <div className='w-full max-w-xs'>
          <RotatingCard />
        </div>
      </div>
      </div>

      {/* the line that closes the section off, end to end, with squares where the margin lines cross it */}
      <div data-reveal='line-x' className='absolute inset-x-0 bottom-0 h-px bg-gray-200 dark:bg-gray-600' aria-hidden='true' />
      <span data-reveal='pop' className='absolute bottom-0 left-(--page-margin) z-10 h-2 w-2 -translate-x-1/2 translate-y-1/2 border border-gray-400 bg-white dark:border-gray-500 dark:bg-black' aria-hidden='true' />
      <span data-reveal='pop' className='absolute bottom-0 right-(--page-margin) z-10 h-2 w-2 translate-x-1/2 translate-y-1/2 border border-gray-400 bg-white dark:border-gray-500 dark:bg-black' aria-hidden='true' />
    </section>
  )
}
