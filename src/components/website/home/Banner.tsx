import { PRICING, YEARLY_SAVINGS_PERCENT } from '@/lib/pricing'

// The strip across the very top. A deep blue: rich and dark against the page's pale blue, so it's the
// one thing that pulls the eye, and the gold tag stands out on it. The offer is the yearly plan's real saving, worked
// out from the prices in src/lib/pricing.ts.
export default function Banner() {
  return (
    <a
      href='#pricing'
      className='flex shrink-0 items-center justify-center gap-3 bg-[#064F8C] px-4 py-3.5 text-center font-jetbrains-mono text-xs uppercase leading-snug text-white transition-colors duration-150 hover:bg-[#054074] focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white sm:text-[13px]'
    >
      <span className='shrink-0 rounded-sm bg-[#FFD65A] px-1.5 py-0.5 font-semibold text-[#08213D]'>News</span>
      <span>Save {YEARLY_SAVINGS_PERCENT}% with the yearly plan<span className='max-sm:hidden'>: ${PRICING.yearly.price} a year</span></span>
    </a>
  )
}
