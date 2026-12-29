'use client'
import OrbLights from './OrbLights'

// The savings orb as something that fills up: level (0..1) of it is lit, up to a straight, still edge, and the rest is empty.
// The card cuts off its lower right, so it fills over the part that shows.
// percent: written on it, white where it's lit and blue where it isn't. Left out, nothing is written.
const SHOWS = 208 // px of its 288 that the card shows, across and down

const Words = ({ percent, className }: { percent: number; className: string }) => (
  <p className={`absolute left-[118px] top-[122px] -translate-x-1/2 -translate-y-1/2 whitespace-nowrap text-center font-outfit text-sm ${className}`}>
    <span className='block font-sans-flex text-4xl font-medium leading-9 tabular-nums tracking-tight'>{percent > 0 && percent < 1 ? '<1' : Math.min(100, Math.floor(percent))}%</span>
    {percent >= 100 ? 'within a year' : 'of goal in a year'}
  </p>
)

export default function SavingsOrb({ level, percent, mode }: { level: number; percent?: number; mode: 'month' | 'year' }) {
  const line = level >= 1 ? 0 : SHOWS - Math.max(6, level * SHOWS) // px from the top to the edge of the fill
  return (
    <div className='absolute -bottom-20 -right-20 h-72 w-72'>
      {/* empty: the rim with its glow, and faint squares */}
      <svg aria-hidden viewBox='0 0 100 100' className='absolute inset-0 h-full w-full overflow-visible [filter:drop-shadow(0_0_4px_rgba(147,197,253,0.9))_drop-shadow(0_0_12px_rgba(96,165,250,0.6))_drop-shadow(0_0_28px_rgba(59,130,246,0.35))]'>
        <circle cx='50' cy='50' r='48' className='fill-[#eff6ff] stroke-[#93c5fd] dark:fill-[#111d38]' strokeWidth={1.5} />
      </svg>
      <div aria-hidden className='absolute inset-3 rounded-full bg-[radial-gradient(rgba(59,130,246,0.35)_1px,transparent_1.4px)] bg-size-[10px_10px]' />
      {percent !== undefined && <Words percent={percent} className='text-blue dark:text-[#93c5fd]' />}
      {/* lit */}
      {level > 0 && (
        <div aria-hidden className='absolute inset-0' style={{ clipPath: `inset(${line}px -2px -2px -2px)` }}>
          <svg viewBox='0 0 100 100' className='absolute inset-0 h-full w-full'>
            <defs>
              <radialGradient id='orb-lit' cx='50%' cy='50%' r='50%'>
                <stop offset='0%' stopColor='#1e3a8a' /><stop offset='55%' stopColor='#1d4ed8' /><stop offset='85%' stopColor='#3b82f6' /><stop offset='100%' stopColor='#93c5fd' />
              </radialGradient>
            </defs>
            <circle cx='50' cy='50' r='48' fill='url(#orb-lit)' stroke='#bfdbfe' strokeWidth={1.5} />
          </svg>
          <OrbLights mode={mode} className='absolute inset-0 h-full w-full' />
          {percent !== undefined && <Words percent={percent} className='text-white' />}
        </div>
      )}
    </div>
  )
}
