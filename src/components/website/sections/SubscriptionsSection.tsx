import Link from 'next/link'
import { PRICING, YEARLY_SAVINGS_PERCENT } from '@/lib/pricing'

// The "Subscriptions" section: its title, centred, then the two plans (yearly picked out as the better
// deal), closed off by a line. Prices come from src/lib/pricing.ts. Payments aren't connected yet, so both
// buttons go to the app, to start free. The title is a small gold square
// with "SUBSCRIPTIONS" beside it, the headline and a short line under it, between the same page margin
// lines. (The squares at its top edge are drawn by the section above.) The navbar's "Pricing" comes here.

// what a subscription gives, whichever way it's paid
const INCLUDED = [
  'Unlimited runs of your system',
  'Up to 20 saved systems, one for each “what if”',
  'Results that name your top issue and what’s behind it',
  'Fixes you can try on your board first',
  'Income, expenses, subscription lists and savings goals',
  'Week, month and year views',
]

const PER_MONTH = (PRICING.yearly.price / 12).toFixed(2) // the yearly price, by the month
const SAVED = PRICING.monthly.price * 12 - PRICING.yearly.price // a year of monthly, less the yearly price
const MONTHS_FREE = Math.floor(SAVED / PRICING.monthly.price)

function Plan({ name, price, per, note, best = false, delay }: { name: string; price: number; per: string; note: React.ReactNode; best?: boolean; delay: number }) {
  return (
    <div data-reveal='rise' data-delay={delay} className={`relative flex w-96 flex-col rounded-2xl border p-8 text-left ${best ? 'border-yellow-400 bg-white shadow-[0_0_24px_rgba(250,204,21,0.3),0_0_60px_rgba(250,204,21,0.15)] dark:bg-gray-900' : 'border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900'}`}>
      {best && (
        <span className='absolute -top-3 left-8 rounded-full bg-mygold px-3 py-1 text-xs font-jetbrains-mono uppercase tracking-wider text-black'>
          Best value · save {YEARLY_SAVINGS_PERCENT}%
        </span>
      )}
      <p className='text-sm font-jetbrains-mono uppercase tracking-widest text-gray-500 dark:text-gray-400'>{name}</p>
      <div className='mt-4 flex items-baseline gap-2'>
        <span className='font-sans-flex text-5xl font-medium tabular-nums tracking-tight text-black dark:text-gray-200'>${price}</span>
        <span className='text-sm font-light font-outfit text-gray-500 dark:text-gray-400'>per {per}</span>
      </div>
      <p className='mt-2 text-sm font-light font-outfit text-gray-500 dark:text-gray-400'>{note}</p>
      <ul className='mt-6 flex flex-col gap-2 border-t border-dashed border-gray-300 pb-8 pt-6 dark:border-gray-700'>
        {/* yearly: what the lower price comes to, first */}
        {(best ? [`Over ${MONTHS_FREE} months free against monthly`, ...INCLUDED] : INCLUDED).map(item => (
          <li key={item} className='flex items-start gap-2 text-sm font-outfit leading-snug text-gray-700 dark:text-gray-300'>
            <i className={`bx bx-check text-lg ${best ? 'text-yellow-500' : 'text-gray-400'}`}></i>
            {item}
          </li>
        ))}
      </ul>
      <Link
        href='/app'
        // (mt-auto keeps both buttons at the bottom, whichever list is longer)
        className={`mt-auto rounded-full border px-6 py-3 text-center text-base font-outfit transition-all duration-300 ${best
          ? 'border-mygold bg-mygold text-black hover:shadow-[0_0_16px_rgba(250,204,21,0.7),0_0_36px_rgba(250,204,21,0.35)]'
          : 'border-gray-300 text-gray-700 hover:border-black hover:text-black dark:border-gray-600 dark:text-gray-300 dark:hover:border-gray-200 dark:hover:text-white'}`}
      >
        Start free
      </Link>
    </div>
  )
}

export default function SubscriptionsSection() {
  return (
    <section id='pricing' className='relative bg-white dark:bg-black'>
      {/* lines down the page at the page margins */}
      <div data-reveal='line-y' className='absolute inset-y-0 left-(--page-margin) w-px bg-gray-200 dark:bg-gray-600' aria-hidden='true' />
      <div data-reveal='line-y' className='absolute inset-y-0 right-(--page-margin) w-px bg-gray-200 dark:bg-gray-600' aria-hidden='true' />

      <div className='flex flex-col items-center px-[calc(var(--page-margin)+3rem)] pb-16 pt-28 text-center'>
        <div data-reveal='rise' className='flex items-center gap-2.5'>
          <span className='h-2.5 w-2.5 bg-mygold' aria-hidden='true' />
          <p className='text-sm font-jetbrains-mono uppercase tracking-widest text-gray-500 dark:text-gray-400'>Subscriptions</p>
        </div>
        <h2 data-reveal='rise' data-delay='1' className='mt-3 text-5xl font-outfit leading-[1.1] tracking-tight text-black dark:text-gray-200'>Start free, upgrade when it pays off.</h2>
        <p data-reveal='rise' data-delay='2' className='mt-4 max-w-md text-sm font-light font-jetbrains-mono leading-relaxed text-gray-500 dark:text-gray-400'>
          Try your system for free. Subscribe for unlimited runs and more saved systems.
        </p>
      </div>

      {/* the two plans, between the margin lines */}
      <div className='mx-(--page-margin) flex flex-wrap items-stretch justify-center gap-8 px-8 pb-28'>
        <Plan delay={1} name='Monthly' price={PRICING.monthly.price} per='month' note='Billed monthly.' />
        <Plan
          delay={2}
          name='Yearly'
          price={PRICING.yearly.price}
          per='year'
          note={<>About <span className='text-black dark:text-gray-200'>${PER_MONTH} a month</span>. You keep ${SAVED} a year.</>}
          best
        />
      </div>

      {/* the line that closes the section off, end to end, with squares where the margin lines cross it */}
      <div data-reveal='line-x' className='absolute inset-x-0 bottom-0 h-px bg-gray-200 dark:bg-gray-600' aria-hidden='true' />
      <span data-reveal='pop' className='absolute bottom-0 left-(--page-margin) z-10 h-2 w-2 -translate-x-1/2 translate-y-1/2 border border-gray-400 bg-white dark:border-gray-500 dark:bg-black' aria-hidden='true' />
      <span data-reveal='pop' className='absolute bottom-0 right-(--page-margin) z-10 h-2 w-2 translate-x-1/2 translate-y-1/2 border border-gray-400 bg-white dark:border-gray-500 dark:bg-black' aria-hidden='true' />
    </section>
  )
}
