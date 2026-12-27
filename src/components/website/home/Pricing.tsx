import Link from 'next/link'
import { PRICING, YEARLY_SAVINGS_PERCENT } from '@/lib/pricing'
import { cut } from './CutCard'
import PricingPlane from './PricingPlane'

// Pricing, on the hero's panel: the same pastel gold with its faint dots, cut corners and centred words. The two plan cards are
// the earlier homepage's (SubscriptionsSection.tsx), with cut corners instead of round ones. Prices come from
// src/lib/pricing.ts.

// The hero's field of faint dots, as DotPlane.tsx draws it: 0.9px dots, one every two cells of 320 / 88 px
const DOTS = { backgroundImage: 'radial-gradient(circle, rgba(120, 90, 0, 0.17) 0.65px, transparent 1.15px)', backgroundSize: '7.2727px 7.2727px', backgroundPosition: '-1.818px -1.818px' }

// what a subscription gives, whichever way it's paid
const INCLUDED = [
  'Unlimited runs of your system',
  'Up to 20 saved systems, one for each “what if”',
  'Results that name your top issue and what’s behind it',
  'Fixes you can try on your board first',
  'Income, expenses, subscription lists and savings goals',
  'Week, month and year views',
]
const PER_MONTH = (PRICING.yearly.price / 12).toFixed(2)
const SAVED = PRICING.monthly.price * 12 - PRICING.yearly.price
const MONTHS_FREE = Math.floor(SAVED / PRICING.monthly.price)

function Plan({ name, price, per, note, best = false }: { name: string; price: number; per: string; note: React.ReactNode; best?: boolean }) {
  return (
    // the glow and the tag sit outside the cut shape, which would clip them
    <div className={`relative grid ${best ? 'drop-shadow-[0_0_18px_rgba(250,204,21,0.45)]' : ''}`}>
      {best && <span className='absolute -top-3 left-8 z-10 bg-mygold px-3 py-1 font-jetbrains-mono text-xs uppercase tracking-wider text-black'>Best value · save {YEARLY_SAVINGS_PERCENT}%</span>}
      {/* the border follows the cut corners, as in CutCard.tsx */}
      <div className={`grid ${best ? 'bg-yellow-400 p-[1.5px]' : 'bg-[#2A2205]/20 p-px'}`} style={{ clipPath: cut('1rem') }}>
        <div className='flex flex-col bg-white p-6 text-left text-black sm:p-8' style={{ clipPath: cut('calc(1rem - 0.4px)') }}>
          <h3 className='font-jetbrains-mono text-sm uppercase tracking-widest text-gray-500'>{name}</h3>
          <p className='mt-4 flex items-baseline gap-2'>
            <span className='font-sans-flex text-5xl font-medium tabular-nums tracking-tight'>${price}</span>
            <span className='font-outfit text-sm font-light text-gray-500'>per {per}</span>
          </p>
          <p className='mt-2 font-outfit text-sm font-light text-gray-500'>{note}</p>
          <ul className='mt-6 flex flex-col gap-2 border-t border-dashed border-gray-300 pb-8 pt-6'>
            {(best ? [`Over ${MONTHS_FREE} months free against monthly`, ...INCLUDED] : INCLUDED).map(item => (
              <li key={item} className='flex items-start gap-2 font-outfit text-sm leading-snug text-gray-700'>
                <i aria-hidden className={`bx bx-check text-lg ${best ? 'text-yellow-500' : 'text-gray-400'}`} />
                {item}
              </li>
            ))}
          </ul>
          {/* mt-auto keeps both buttons at the bottom, whichever list is longer */}
          <Link
            href='/app'
            className={`mt-auto border px-6 py-3 text-center font-outfit text-base transition-[transform,background-color,border-color] duration-150 active:scale-[0.98] focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-black ${best ? 'border-mygold bg-mygold text-black hover:border-yellow-400 hover:bg-yellow-400' : 'border-gray-300 text-gray-700 hover:border-black hover:text-black'}`}
          >
            Start free
          </Link>
        </div>
      </div>
    </div>
  )
}

export default function Pricing() {
  return (
    <section id='pricing' aria-labelledby='pricing-title' className='bg-white px-4 pb-4 sm:px-8 sm:pb-8'>
      <div className='relative flex flex-col items-center bg-[#FDF1C9] px-4 pb-12 pt-44 text-center text-[#2A2205] sm:px-8 lg:pb-24 xl:pt-24' style={{ clipPath: cut('1.5rem'), ...DOTS }}>
        {/* behind everything below; on a narrow screen it has the strip above the title */}
        <PricingPlane />
        <h2 id='pricing-title' className='relative font-sans text-balance text-[clamp(1.75rem,4.2vw,3.75rem)] font-medium leading-[1.05] tracking-[-0.03em]'>
          <span className='block'>Start free.</span>{' '}
          <span className='block'>Upgrade when it pays off.</span>
        </h2>
        <p className='relative mt-5 max-w-[34rem] text-pretty font-sans text-base leading-relaxed text-[#2A2205]/75 lg:text-lg'>Try your system for free. Subscribe for unlimited runs and more saved systems.</p>

        <div className='relative mt-12 grid w-full max-w-[50rem] gap-8 md:grid-cols-2 lg:mt-14'>
          <Plan name='Monthly' price={PRICING.monthly.price} per='month' note='Billed monthly.' />
          <Plan name='Yearly' price={PRICING.yearly.price} per='year' note={<>About <span className='text-black'>${PER_MONTH} a month</span>. You keep ${SAVED} a year.</>} best />
        </div>
      </div>
    </section>
  )
}
