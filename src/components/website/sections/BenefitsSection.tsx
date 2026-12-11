'use client'

import { useEffect, useRef, useState } from 'react'
import LoopVideo from './LoopVideo'

// The "Benefits" section: its title, centred, then two parts (the five benefits on the left third), closed off
// by a line. The title is a small gold square with
// "BENEFITS" beside it, the headline and a short line under it, between the same margin lines as
// the sections above.

const BENEFITS = [
  { title: 'Build your best financial system', text: 'Design how your money should move, then adjust it until it works.', detail: 'Start with what you earn and spend today. Then move things around: pay a bill from a different income, add a savings goal, drop what you don’t use. Run it again each time and keep the version that works for you.' },
  { title: 'Keep more of what you make', text: 'Find what pulls hardest on your income and where there’s room to save.', detail: 'After a run, your results show what takes the most from your income, next to the usual guide, so you can see which costs are heavy and where you could free up money.' },
  { title: 'Know what you need to earn', text: 'See whether your income carries your life, and how far short it is if not.', detail: 'Your system adds up what goes out against what comes in. If it doesn’t fit, you see the size of the gap and what bringing in more would change.' },
  { title: 'See your financial model', text: 'Income, bills and savings connected, so one change shows its effect on the rest.', detail: 'Every card is linked to what it depends on: which income pays which bill, what feeds your savings, and what is left over each week, month or year.' },
  { title: 'Test big decisions first', text: 'A new rent, a raise or a bigger goal: try it on your board before you commit.', detail: 'Change a rent amount, raise a paycheck or add a goal, then run it again. You see the effect on your month before you sign anything.' },
]

export default function BenefitsSection() {
  const [selected, setSelected] = useState(0) // which benefit the right side shows
  // the timer only runs while the list is on screen, so it starts at the first one when you get there
  const list = useRef<HTMLOListElement>(null)
  const [onScreen, setOnScreen] = useState(false)
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { threshold: 0.3 })
    if (list.current) observer.observe(list.current)
    return () => observer.disconnect()
  }, [])
  const shown = BENEFITS[selected]
  return (
    <section id='benefits' className='relative bg-white dark:bg-black'>
      {/* lines down the page at the page margins */}
      <div data-reveal='line-y' className='absolute inset-y-0 left-(--page-margin) w-px bg-gray-200 dark:bg-gray-600' aria-hidden='true' />
      <div data-reveal='line-y' className='absolute inset-y-0 right-(--page-margin) w-px bg-gray-200 dark:bg-gray-600' aria-hidden='true' />
      {/* squares where the margin lines cross the line under the section above, at the top of this section */}
      <span data-reveal='pop' className='absolute left-(--page-margin) top-0 z-10 h-2 w-2 -translate-x-1/2 -translate-y-1/2 border border-gray-400 bg-white dark:border-gray-500 dark:bg-black' aria-hidden='true' />
      <span data-reveal='pop' className='absolute right-(--page-margin) top-0 z-10 h-2 w-2 translate-x-1/2 -translate-y-1/2 border border-gray-400 bg-white dark:border-gray-500 dark:bg-black' aria-hidden='true' />

      <div className='flex flex-col items-center px-[calc(var(--page-margin)+3rem)] py-28 text-center'>
        <div data-reveal='rise' className='flex items-center gap-2.5'>
          <span className='h-2.5 w-2.5 bg-mygold' aria-hidden='true' />
          <p className='text-sm font-jetbrains-mono uppercase tracking-widest text-gray-500 dark:text-gray-400'>Benefits</p>
        </div>
        <h2 data-reveal='rise' data-delay='1' className='mt-3 text-5xl font-outfit leading-[1.1] tracking-tight text-black dark:text-gray-200'>See your money clearly.</h2>
        <p data-reveal='rise' data-delay='2' className='mt-4 max-w-md text-sm font-light font-jetbrains-mono leading-relaxed text-gray-500 dark:text-gray-400'>
          What changes once your income, bills and savings sit on one board.
        </p>
      </div>

      {/* two parts between the margin lines: the five benefits in a column on the left (a third of the width), the visual and its detail on the right.
          At 1200px and below they stack: the visual, the detail, then the benefits in two columns (the fifth across both), in one column at 650px and below */}
      <div className='mx-(--page-margin) flex divide-x divide-gray-200 border-t border-gray-200 dark:divide-gray-600 dark:border-gray-600 max-[1201px]:flex-col-reverse max-[1201px]:divide-x-0'>
        <ol ref={list} className='timer-list w-1/3 shrink-0 divide-y divide-gray-200 dark:divide-gray-600 max-[1201px]:w-full max-[1201px]:border-t min-[651px]:max-[1201px]:grid min-[651px]:max-[1201px]:grid-cols-2 min-[651px]:max-[1201px]:[&>li:last-child]:col-span-2 min-[651px]:max-[1201px]:[&>li:nth-child(odd):not(:last-child)]:border-r'>
          {BENEFITS.map((benefit, i) => (
            <li key={benefit.title} data-reveal='rise' data-delay={Math.min(i, 4)}>
              {/* click to show it on the right: gray on hover. The picked one's gold bar fills from the top as a timer, then moves to the next (pointing at the list holds it) */}
              <button
                type='button'
                onClick={() => setSelected(i)}
                aria-pressed={i === selected}
                className={`relative flex h-full w-full cursor-pointer gap-4 border-l-2 px-8 py-8 text-left transition-colors ${i === selected ? 'border-mygold/25 bg-gray-100 dark:bg-white/10' : 'border-transparent hover:bg-gray-50 dark:hover:bg-white/5'}`}
              >
                {i === selected && (
                  <span
                    className='timer-stripe absolute inset-y-0 -left-0.5 w-0.5 bg-mygold'
                    style={onScreen ? undefined : { animationPlayState: 'paused' }}
                    onAnimationEnd={() => setSelected((i + 1) % BENEFITS.length)}
                    aria-hidden='true'
                  />
                )}
                <span className='pt-1 text-sm font-jetbrains-mono text-yellow-600 dark:text-yellow-400'>{String(i + 1).padStart(2, '0')}</span>
                <span className='block'>
                  <span className='block text-xl font-outfit leading-tight text-black dark:text-gray-200'>{benefit.title}</span>
                  <span className='mt-2 block text-sm font-light font-jetbrains-mono leading-relaxed text-gray-500 dark:text-gray-400'>{benefit.text}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>
        {/* the other two thirds: a recording of the app on top (the same one whichever benefit is picked), the detail under it */}
        <div className='flex flex-1 flex-col max-[1201px]:flex-none'>
          <div className='flex min-h-[24rem] flex-1 items-center justify-center p-8 max-[1201px]:min-h-0 max-[651px]:p-4'>
            <div data-reveal='rise' data-delay='1' className='w-full'>
              <LoopVideo src='/site-videos/benefits/benefits-loop.mp4' shape='aspect-[2036/1080]' backdrop='bg-gray-950' label='A system in Meldia Flow and its results' />
            </div>
          </div>
          <div className='border-t border-gray-200 px-12 py-10 dark:border-gray-600 max-[1201px]:min-h-[14rem] max-[651px]:min-h-[22rem] max-[651px]:px-6'>
            <div data-reveal='rise' data-delay='2'>
            <h3 className='text-2xl font-outfit leading-tight text-black dark:text-gray-200'>{shown.title}</h3>
            <p className='mt-3 max-w-xl text-sm font-light font-jetbrains-mono leading-relaxed text-gray-500 dark:text-gray-400'>
              {shown.detail}
            </p>
            </div>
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
