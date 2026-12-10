import Link from 'next/link'
import Goldie from '@/components/app/Goldie'

// The hero's words, for a white page, or for a black one with `dark` (aligned left, or centred with `center`): the title (with Goldie at the end),
// the subtext, the buttons and the check items in a row (they wrap on a narrow screen).

const FACTS = ['No sign-up to start', 'No bank linking', 'Nothing kept unless you sign up']

// `media` (a picture, say) goes right under the buttons, above the check items.
export default function HeroText({ className = '', center = false, media }: { className?: string; center?: boolean; media?: React.ReactNode }) {
  return (
    <div className={`flex flex-col ${center ? 'items-center text-center' : 'items-start text-left'} ${className}`}>
      <h1 style={{ animationDelay: '200ms' }} className={`load-rise max-w-2xl text-6xl font-outfit leading-[1.05] tracking-tight text-black dark:text-gray-200`}>
        Map your money. See{' '}
        <span className='underline decoration-mygold decoration-4 underline-offset-8'>why</span>
        {' '}it runs out.
        {/* Goldie, at the end of the title */}
        <span className='ml-4 inline-block align-middle'>
          <Goldie size={44} />
        </span>
      </h1>

      <p style={{ animationDelay: '380ms' }} className={`load-rise mt-5 max-w-lg text-lg font-light font-outfit leading-relaxed text-gray-500 dark:text-gray-400`}>
        Turn “I just put money here” into a clear flowchart of your cash flow, and find the leaks you didn’t know you had.
      </p>

      <div style={{ animationDelay: '540ms' }} className={`load-rise mt-7 flex flex-wrap items-center gap-3 ${center ? 'justify-center' : ''}`}>
        <Link
          href='/app'
          className={`flex items-center gap-2 rounded-full border px-6 py-3 text-base font-outfit transition-all duration-300 hover:border-yellow-400 hover:shadow-[0_0_16px_rgba(250,204,21,0.6),0_0_36px_rgba(250,204,21,0.3),inset_0_0_14px_rgba(250,204,21,0.22)] hover:[text-shadow:0_0_10px_rgba(250,204,21,0.9)] border-black bg-black text-white hover:bg-white hover:text-black dark:border-gray-200 dark:bg-gray-200 dark:text-black dark:hover:bg-black dark:hover:text-yellow-100`}
        >
          Map your flow, free
          <i className='bx bx-right-arrow-alt text-xl'></i>
        </Link>
        <a
          href='#how'
          className={`rounded-full border px-6 py-3 text-base font-outfit transition-colors border-gray-300 text-gray-700 hover:border-black hover:text-black dark:border-gray-500 dark:text-gray-300 dark:hover:border-gray-200 dark:hover:text-white`}
        >
          See how it works
        </a>
      </div>

      {/* the picture may be wider than the words: out to 3rem inside the 20rem margin lines */}
      {media && <div className='mt-24 w-[calc(100vw-46rem)] min-w-full shrink-0'>{media}</div>}

      <ul style={{ animationDelay: '700ms' }} className={`load-rise mt-8 flex flex-wrap gap-x-6 gap-y-2 ${center ? 'justify-center' : ''}`}>
        {FACTS.map(fact => (
          <li key={fact} className={`flex items-center gap-2 text-sm font-light font-outfit text-gray-500 dark:text-gray-400`}>
            <i className={`bx bx-check text-lg text-gray-400 dark:text-gray-500`}></i>
            {fact}
          </li>
        ))}
      </ul>
    </div>
  )
}
