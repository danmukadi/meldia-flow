import Goldie from '@/components/app/Goldie'
import VoiceBars from '@/components/app/sidebar/VoiceBars'
import ExampleSystem from './ExampleSystem'

// The "Proof" section: its title centred at the top, with a before and after under it, between the same 20rem margin lines, closed off by a line. (The squares at its top edge are drawn
// by the section above.)

export default function ProofSection() {
  return (
    <section id='proof' className='relative min-h-[46rem] bg-white dark:bg-black'>
      {/* lines down the page at the 20rem margins */}
      <div data-reveal='line-y' className='absolute inset-y-0 left-80 w-px bg-gray-200 dark:bg-gray-600' aria-hidden='true' />
      <div data-reveal='line-y' className='absolute inset-y-0 right-80 w-px bg-gray-200 dark:bg-gray-600' aria-hidden='true' />

      <div className='flex flex-col items-center px-[23rem] pt-28 text-center'>
        <div data-reveal='rise' className='flex items-center gap-2.5'>
          <span className='h-2.5 w-2.5 bg-mygold' aria-hidden='true' />
          <p className='text-sm font-jetbrains-mono uppercase tracking-widest text-gray-500 dark:text-gray-400'>Proof</p>
        </div>
        <h2 data-reveal='rise' data-delay='1' className='mt-3 text-5xl font-outfit leading-[1.1] tracking-tight text-black dark:text-gray-200'>Build your strongest system.</h2>
        <p data-reveal='rise' data-delay='2' className='mt-4 max-w-md text-sm font-light font-jetbrains-mono leading-relaxed text-gray-500 dark:text-gray-400'>
          The same income, before and after it’s mapped out and put to work.
        </p>
      </div>

      {/* between the margin lines, split down the middle by a dashed line: the before on the left, the after on the right */}
      <div className='mx-80 mt-16 grid grid-cols-2'>
        <div className='border-r border-dashed border-gray-300 px-12 pb-20 pt-4 dark:border-gray-600'>
          <p data-reveal='rise' className='mb-8 text-center text-sm font-jetbrains-mono uppercase tracking-widest text-red-500'>Before</p>
          {/* what the results would say, in Goldie's voice */}
          <div data-reveal='rise' data-delay='1' className='mx-auto mb-12 w-full max-w-sm'>
            <div className='flex items-center gap-3'>
              <Goldie size={28} />
              <VoiceBars />
            </div>
            <p className='mt-5 text-sm font-light font-outfit text-gray-400'>Top issue</p>
            <p className='mt-1 text-2xl font-outfit leading-tight text-black dark:text-gray-200'>You’ll be <span className='text-red-500'>$750</span> short before your next paycheck.</p>
          </div>
          <ExampleSystem when='before' />
        </div>
        <div className='px-12 pb-20 pt-4'>
          <p data-reveal='rise' className='mb-8 text-center text-sm font-jetbrains-mono uppercase tracking-widest text-green-500'>After</p>
          <div data-reveal='rise' data-delay='1' className='mx-auto mb-12 w-full max-w-sm'>
            <div className='flex items-center gap-3'>
              <Goldie size={28} />
              <VoiceBars />
            </div>
            <p className='mt-5 text-sm font-light font-outfit text-gray-400'>All clear</p>
            <p className='mt-1 text-2xl font-outfit leading-tight text-black dark:text-gray-200'>Bills paid, $200 saved, and <span className='text-green-500'>$170</span> still yours this month.</p>
          </div>
          <ExampleSystem when='after' />
        </div>
      </div>

      {/* the line that closes the section off, end to end, with squares where the margin lines cross it */}
      <div data-reveal='line-x' className='absolute inset-x-0 bottom-0 h-px bg-gray-200 dark:bg-gray-600' aria-hidden='true' />
      <span data-reveal='pop' className='absolute bottom-0 left-80 z-10 h-2 w-2 -translate-x-1/2 translate-y-1/2 border border-gray-400 bg-white dark:border-gray-500 dark:bg-black' aria-hidden='true' />
      <span data-reveal='pop' className='absolute bottom-0 right-80 z-10 h-2 w-2 translate-x-1/2 translate-y-1/2 border border-gray-400 bg-white dark:border-gray-500 dark:bg-black' aria-hidden='true' />
    </section>
  )
}
