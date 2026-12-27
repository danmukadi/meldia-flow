import Sterling from '@/components/app/Sterling'
import OnScreen from './OnScreen'

// What Meldia Flow is: a small title over one sentence, in the middle of the page, with Sterling at the side looking at
// them. Kept short and quiet between the hero and the first dotted board.
export default function WhatIs() {
  return (
    <section id='what' aria-labelledby='what-title' className='bg-white px-6 pb-14 pt-10 text-center text-[#08213D] sm:px-8'>
      {/* Sterling hangs off the side, so the words stay in the true middle; under them on a phone */}
      <div className='relative mx-auto w-full max-w-[29rem]'>
        <h2 id='what-title' className='font-outfit text-2xl font-medium leading-tight tracking-[-0.04em] lg:text-3xl'>A flowchart for your finances</h2>
        <p className='mt-3 text-pretty font-jetbrains-mono text-sm leading-relaxed text-[#08213D]/75'>Each paycheck, bill and savings goal becomes a card, and you link them the way your money really moves.</p>
        <OnScreen className='mx-auto mt-5 h-9 w-9 sm:absolute sm:left-full sm:top-1/2 sm:ml-6 sm:mt-0 sm:-translate-y-1/2'><Sterling size={36} gaze='left' /></OnScreen>
      </div>
    </section>
  )
}
