'use client'

import { useRef, useState, type ReactNode } from 'react'

// Proof's two sides, between the page margins. Side by side with a dashed line down the middle; at 768px
// and below one at a time, changed by swiping or with the Before / After switch. The switch stays on screen
// (under the hanging navbar), so you can flip between the two at the same spot in the system.

const SIDES = [
  { label: 'Before', active: 'bg-red-500 text-white' },
  { label: 'After', active: 'bg-green-500 text-black' },
]

const PANEL = 'min-w-0 px-12 pb-20 pt-4 max-[769px]:w-full max-[769px]:shrink-0 max-[769px]:snap-center max-[769px]:px-6'

export default function BeforeAfter({ before, after }: { before: ReactNode; after: ReactNode }) {
  const track = useRef<HTMLDivElement>(null)
  const [side, setSide] = useState(0)

  const show = (i: number) => track.current?.scrollTo({ left: i * track.current.clientWidth })

  return (
    <div className='mx-(--page-margin) mt-16'>
      <div className='sticky top-[5.25rem] z-20 mb-6 hidden justify-center max-[769px]:flex'>
        <div className='flex rounded-full border border-gray-300 bg-white p-1 shadow-lg dark:border-gray-700 dark:bg-gray-950'>
          {SIDES.map((item, i) => (
            <button
              key={item.label}
              type='button'
              onClick={() => show(i)}
              aria-pressed={side === i}
              className={`cursor-pointer rounded-full px-6 py-2 text-sm font-jetbrains-mono uppercase tracking-widest transition-colors ${side === i ? item.active : 'text-gray-500 dark:text-gray-400'}`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div
        ref={track}
        onScroll={event => setSide(Math.round(event.currentTarget.scrollLeft / event.currentTarget.clientWidth))}
        className='no-scrollbar grid grid-cols-2 max-[769px]:flex max-[769px]:snap-x max-[769px]:snap-mandatory max-[769px]:overflow-x-auto max-[769px]:overflow-y-hidden motion-safe:scroll-smooth'
      >
        <div className={`border-r border-dashed border-gray-300 dark:border-gray-600 max-[769px]:border-r-0 ${PANEL}`}>{before}</div>
        <div className={PANEL}>{after}</div>
      </div>
    </div>
  )
}
