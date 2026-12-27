import { PRICING, YEARLY_SAVINGS_PERCENT } from '@/lib/pricing'

// The strip across the very top. A deep money green: rich and dark against the page's pale gold, so it's the
// one thing that pulls the eye, and the gold tag ties it back. The offer is the yearly plan's real saving, worked
// out from the prices in src/lib/pricing.ts.
export default function Banner() {
  return (
    <a
      href='#pricing'
      className='flex shrink-0 items-center justify-center gap-3 bg-[#0B6B4F] px-4 py-3.5 text-center font-jetbrains-mono text-xs uppercase leading-snug text-white transition-colors duration-150 hover:bg-[#095A42] focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white sm:text-[13px]'
    >
      <span className='shrink-0 rounded-sm bg-[#FFD65A] px-1.5 py-0.5 font-semibold text-[#2A2205]'>News</span>
      <span>Save {YEARLY_SAVINGS_PERCENT}% with the yearly plan<span className='max-sm:hidden'>: ${PRICING.yearly.price} a year</span></span>
    </a>
  )
}
