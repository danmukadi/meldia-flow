import LoopVideo from './LoopVideo'

// The "How it works" section: its title, centred, then the three steps in three columns, closed off by a
// line. The title is a small gold square with
// "HOW IT WORKS" beside it, the headline and a short line under it, between the same margin lines as the sections above.

const STEPS = [
  { number: '01', step: 'Add', title: 'Add your cards', text: 'Put in your income, bills and savings. Nothing to link, just your numbers.', video: { src: '/site-videos/how-it-works/01-add.mp4', backdrop: 'bg-gray-950', label: 'Adding an income card in Meldia Flow' } },
  { number: '02', step: 'Connect', title: 'Connect them', text: 'Draw a line from each paycheck to what it pays for.', video: { src: '/site-videos/how-it-works/02-connect.mp4', backdrop: 'bg-gray-950', label: 'Linking cards to the income that pays for them' } },
  { number: '03', step: 'Run', title: 'Run your system', text: 'See where every dollar goes, what is left over and what to fix.', video: { src: '/site-videos/how-it-works/03-run.mp4', backdrop: 'bg-gray-900', label: 'The results after running a system' } },
]

export default function HowItWorksSection() {
  return (
    <section id='how' className='relative bg-white dark:bg-black'>
      {/* lines down the page at the page margins, from the top of this section to its bottom */}
      <div data-reveal='line-y' className='absolute inset-y-0 left-(--page-margin) w-px bg-gray-200 dark:bg-gray-600' aria-hidden='true' />
      <div data-reveal='line-y' className='absolute inset-y-0 right-(--page-margin) w-px bg-gray-200 dark:bg-gray-600' aria-hidden='true' />
      {/* squares where the margin lines cross the line under the section above, at the top of this section */}
      <span data-reveal='pop' className='absolute left-(--page-margin) top-0 z-10 h-2 w-2 -translate-x-1/2 -translate-y-1/2 border border-gray-400 bg-white dark:border-gray-500 dark:bg-black' aria-hidden='true' />
      <span data-reveal='pop' className='absolute right-(--page-margin) top-0 z-10 h-2 w-2 translate-x-1/2 -translate-y-1/2 border border-gray-400 bg-white dark:border-gray-500 dark:bg-black' aria-hidden='true' />

      {/* the title, centred between the margin lines (page margins, plus 3rem of padding) */}
      <div className='flex flex-col items-center px-[calc(var(--page-margin)+3rem)] py-28 text-center'>
        <div data-reveal='rise' className='flex items-center gap-2.5'>
          <span className='h-2.5 w-2.5 bg-mygold' aria-hidden='true' />
          <p className='text-sm font-jetbrains-mono uppercase tracking-widest text-gray-500 dark:text-gray-400'>How it works</p>
        </div>
        <h2 data-reveal='rise' data-delay='1' className='mt-3 text-5xl font-outfit leading-[1.1] tracking-tight text-black dark:text-gray-200'>From paycheck to answers in three steps.</h2>
        <p data-reveal='rise' data-delay='2' className='mt-4 max-w-md text-sm font-light font-jetbrains-mono leading-relaxed text-gray-500 dark:text-gray-400'>
          Add what comes in and goes out, connect it, and run your system.
        </p>
      </div>

      {/* the three steps, in three columns between the margin lines; at 1200px and below one under the other, words then recording */}
      <div className='mx-(--page-margin) flex divide-x divide-gray-200 border-t border-gray-200 dark:divide-gray-600 dark:border-gray-600 max-[1201px]:flex-col max-[1201px]:divide-x-0 max-[1201px]:divide-y'>
        {/* each has its words and a recording of that step: the words alternate top, bottom, top */}
        {STEPS.map((step, i) => (
          <div key={step.number} className={`flex min-h-[32rem] min-w-0 flex-1 justify-between gap-10 py-14 max-[1201px]:min-h-0 max-[1201px]:flex-none max-[1201px]:flex-col ${i % 2 === 1 ? 'flex-col-reverse' : 'flex-col'}`}>
            <div data-reveal='rise' data-delay={i + 1} className='px-12 max-[1201px]:px-5 max-[1201px]:mx-auto max-[1201px]:w-full max-[1201px]:max-w-2xl'>
            <p className='text-sm font-jetbrains-mono uppercase tracking-widest text-yellow-600 dark:text-yellow-400'>{step.number} <span className='text-gray-500 dark:text-gray-400'>{step.step}</span></p>
            <h3 className='mt-4 text-2xl font-outfit leading-tight text-black dark:text-gray-200'>{step.title}</h3>
            <p className='mt-3 text-sm font-light font-jetbrains-mono leading-relaxed text-gray-500 dark:text-gray-400'>{step.text}</p>
            </div>
            {/* wider than the words, to give the recording what room there is */}
            <div data-reveal='rise' data-delay={i + 1} className='px-5 max-[1201px]:mx-auto max-[1201px]:w-full max-[1201px]:max-w-2xl'>
              <LoopVideo {...step.video} />
            </div>
          </div>
        ))}
      </div>

      {/* the line that closes the section off, end to end, with squares where the margin lines cross it */}
      <div data-reveal='line-x' className='absolute inset-x-0 bottom-0 h-px bg-gray-200 dark:bg-gray-600' aria-hidden='true' />
      <span data-reveal='pop' className='absolute bottom-0 left-(--page-margin) z-10 h-2 w-2 -translate-x-1/2 translate-y-1/2 border border-gray-400 bg-white dark:border-gray-500 dark:bg-black' aria-hidden='true' />
      <span data-reveal='pop' className='absolute bottom-0 right-(--page-margin) z-10 h-2 w-2 translate-x-1/2 translate-y-1/2 border border-gray-400 bg-white dark:border-gray-500 dark:bg-black' aria-hidden='true' />
    </section>
  )
}
