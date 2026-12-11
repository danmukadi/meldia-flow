import ConnectPreview from './ConnectPreview'
import FixPreview from './FixPreview'
import VerdictPreview from './VerdictPreview'

// The "Features" section's title, split left and right (unlike the centred ones above): the small gold
// square with "FEATURES" and the headline on the left, a short description on the right, between the same
// margin lines. Under it, the three core features in cells, closed off by a line. (The squares at its top edge are drawn by the section above.)

// the three core features: the first is the big cell on the left, the other two are stacked on the right
const FEATURES = [
  { icon: 'bx-link', tag: 'Connect', title: 'Connect your money', text: 'Add income, bills and savings as cards, link them, and arrange them the way that makes sense to you.' },
  { icon: 'bx-bar-chart-alt-2', tag: 'Results', title: 'Results in plain words', text: 'Run your system and see what adds up, what doesn’t, and what takes the most from your income.' },
  { icon: 'bx-wrench', tag: 'Fixes', title: 'Try a fix first', text: 'Pick a suggested change, see it on your board, and what it would improve and cost.' },
]

// One feature's cell: room for its picture, with its title and a line at the bottom.
function Cell({ feature, visual, className = '' }: { feature: (typeof FEATURES)[number]; visual?: React.ReactNode; className?: string }) {
  return (
    <div className={`flex flex-col justify-end p-12 ${className}`}>
      {visual && <div data-reveal='rise' className='flex flex-1 flex-col items-center justify-center pb-8'>{visual}</div>}
      <div data-reveal='rise' data-delay='1' className='mb-3 flex items-center gap-2'>
        <i className={`bx ${feature.icon} text-sm text-yellow-600 dark:text-yellow-400`} aria-hidden='true'></i>
        <p className='text-xs font-jetbrains-mono uppercase tracking-widest text-gray-500 dark:text-gray-400'>{feature.tag}</p>
      </div>
      <h3 data-reveal='rise' data-delay='2' className='text-2xl font-outfit leading-tight text-black dark:text-gray-200'>{feature.title}</h3>
      <p data-reveal='rise' data-delay='3' className='mt-3 max-w-md text-sm font-light font-jetbrains-mono leading-relaxed text-gray-500 dark:text-gray-400'>{feature.text}</p>
    </div>
  )
}

export default function FeaturesSection() {
  return (
    <section id='features' className='relative bg-white dark:bg-black'>
      {/* lines down the page at the page margins */}
      <div data-reveal='line-y' className='absolute inset-y-0 left-(--page-margin) w-px bg-gray-200 dark:bg-gray-600' aria-hidden='true' />
      <div data-reveal='line-y' className='absolute inset-y-0 right-(--page-margin) w-px bg-gray-200 dark:bg-gray-600' aria-hidden='true' />

      {/* page margins, plus 3rem of padding between the margin lines and the content; the words sit low in the section. At 768px and below the description goes under the title */}
      <div className='flex items-end justify-between gap-16 px-[calc(var(--page-margin)+3rem)] pb-10 pt-48 max-[769px]:flex-col max-[769px]:items-start max-[769px]:gap-4 max-[769px]:pt-28'>
        <div className='max-w-xl'>
          <div data-reveal='rise' className='flex items-center gap-2.5'>
            <span className='h-2.5 w-2.5 bg-mygold' aria-hidden='true' />
            <p className='text-sm font-jetbrains-mono uppercase tracking-widest text-gray-500 dark:text-gray-400'>Features</p>
          </div>
          <h2 data-reveal='rise' data-delay='1' className='mt-3 text-5xl font-outfit leading-[1.1] tracking-tight text-black dark:text-gray-200'>Everything on one board.</h2>
        </div>
        <p data-reveal='rise' data-delay='2' className='max-w-sm text-sm font-light font-jetbrains-mono leading-relaxed text-gray-500 dark:text-gray-400'>
          The cards, links and results you use to map your money and find what doesn’t add up.
        </p>
      </div>

      {/* between the margin lines, in halves: one tall cell on the left, two stacked on the right; at 768px and below all three in one column */}
      <div className='mx-(--page-margin) grid grid-cols-2 divide-x divide-gray-200 border-t border-gray-200 dark:divide-gray-600 dark:border-gray-600 max-[769px]:grid-cols-1 max-[769px]:divide-x-0 max-[769px]:divide-y'>
        <Cell feature={FEATURES[0]} visual={<ConnectPreview />} className='min-h-[58rem] max-[769px]:min-h-0' />
        <div className='flex flex-col divide-y divide-gray-200 dark:divide-gray-600'>
          <Cell feature={FEATURES[1]} visual={<VerdictPreview />} className='flex-1' />
          <Cell feature={FEATURES[2]} visual={<FixPreview />} className='flex-1' />
        </div>
      </div>

      {/* the line that closes the section off, end to end, with squares where the margin lines cross it */}
      <div data-reveal='line-x' className='absolute inset-x-0 bottom-0 h-px bg-gray-200 dark:bg-gray-600' aria-hidden='true' />
      <span data-reveal='pop' className='absolute bottom-0 left-(--page-margin) z-10 h-2 w-2 -translate-x-1/2 translate-y-1/2 border border-gray-400 bg-white dark:border-gray-500 dark:bg-black' aria-hidden='true' />
      <span data-reveal='pop' className='absolute bottom-0 right-(--page-margin) z-10 h-2 w-2 translate-x-1/2 translate-y-1/2 border border-gray-400 bg-white dark:border-gray-500 dark:bg-black' aria-hidden='true' />
    </section>
  )
}
