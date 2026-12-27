import { useEffect, useRef, type Ref } from 'react'
import Sterling, { type SterlingHandle } from '@/components/app/Sterling'
import { LOGO_F, LOW, WORD_WIDTH } from './flowLetters'
import './preloader.css'

// The website's preloader: Sterling and "Meldia" on one small line in the middle of a white page, with "flow" coming out
// after it, in the logo's lettering, each time he hops, over and over until
// `leaving`. Then the white lifts away. The timing is in preloader.css. Design page: /test-preloader.
// `opening`: it's covering the real homepage (Opening.tsx), not being shown on its design page.
interface PreloaderProps {
  leaving: boolean
  onGone: () => void
  opening?: boolean
  ref?: Ref<HTMLDivElement>
}

export default function Preloader({ leaving, onGone, opening, ref }: PreloaderProps) {
  const sterling = useRef<SterlingHandle>(null)
  const line = useRef<HTMLDivElement>(null)

  // His first hop, in step with the loop, which may have been going for a while before this code arrived
  useEffect(() => {
    const played = Number(line.current?.getAnimations()[0]?.currentTime ?? Infinity)
    if (played > 550) return // too late for this turn: he joins in on the next
    const timer = setTimeout(() => sterling.current?.play('hop'), Math.max(0, 450 - played))
    return () => clearTimeout(timer)
  }, [])

  return (
    <div
      ref={ref}
      data-opening={opening ? '' : undefined}
      suppressHydrationWarning // Opening.tsx may have hidden it already
      role='status'
      aria-label='Meldia Flow is loading'
      onTransitionEnd={e => { if (leaving && e.target === e.currentTarget) onGone() }}
      className={`preloader fixed inset-0 z-40 flex items-center justify-center bg-white text-black ${leaving ? 'preloader-leaving' : ''}`}
    >
      <div aria-hidden className='preloader-in'>
        <div
          ref={line}
          className='preloader-line flex items-center gap-3 text-[1.75rem]'
          onAnimationIteration={e => { if (e.target === e.currentTarget) sterling.current?.play('hop') }}
        >
          <Sterling ref={sterling} size={40} />
          <p className='relative whitespace-pre font-sans font-medium leading-none tracking-[-0.03em]'>
            Meldia
            <span data-flow className='absolute left-full top-0'>
              {' '}
              {/* 1.2 times the size of "Meldia", so the small letters of both are the same height */}
              <svg viewBox={`0 -705 ${WORD_WIDTH} 705`} style={{ height: `${0.705 * 1.2}em` }} className='preloader-word inline overflow-visible align-baseline text-mygold' fill='currentColor'>
                <path {...LOGO_F} />
                {LOW.map(({ x, d }) => <path key={x} transform={`translate(${x} 0)`} d={d} stroke='currentColor' strokeWidth={22} />)}
              </svg>
            </span>
          </p>
        </div>
      </div>
    </div>
  )
}
