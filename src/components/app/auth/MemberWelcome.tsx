'use client'

import { useEffect } from 'react'
import Sterling from '../Sterling'

// The celebration after paying: shown on Settings once the account is confirmed as a member.
// Escape, a click outside or a button closes it. Design page: /app/test-plans.

const UNLOCKED = ['Unlimited runs', 'Up to 20 saved systems']

// Little squares falling once, spread by their number (so they land the same way every time).
const CONFETTI = Array.from({ length: 48 }, (_, i) => ({
  left: (i * 37) % 100,
  size: 6 + (i % 3) * 3,
  delay: (i % 12) * 0.11,
  duration: 2.4 + (i % 5) * 0.35,
  color: ['bg-mygold', 'bg-blue', 'bg-mygold', 'bg-gray-200'][i % 4],
}))

export function MemberWelcomeCard({ onOpenApp, onClose }: { onOpenApp: () => void; onClose: () => void }) {
  return (
    <div className='w-[420px] rounded-2xl bg-white dark:bg-gray-900 p-8 text-center shadow-xl'>
      <div className='flex justify-center pt-3'>
        <Sterling size={72} arrive='flip' />
      </div>
      <p className='mt-6 text-3xl font-outfit text-black dark:text-gray-200'>You’re a member!</p>
      <p className='mt-2 text-sm font-light font-outfit leading-relaxed text-gray-500 dark:text-gray-400'>Thank you for backing Meldia Flow. Here’s what just opened up.</p>
      <ul className='mt-6 divide-y divide-gray-200 dark:divide-gray-800 border-y border-gray-200 dark:border-gray-800'>
        {UNLOCKED.map(item => (
          <li key={item} className='flex items-center justify-center gap-2 py-3 text-base font-outfit text-black dark:text-gray-200'>
            <i className='bx bx-check text-lg text-mygold'></i>
            {item}
          </li>
        ))}
      </ul>
      <button type='button' onClick={onOpenApp} className='mt-6 w-full rounded-full bg-mygold py-3 text-sm font-outfit font-medium text-black transition-colors hover:bg-black hover:text-white dark:hover:bg-gray-200 dark:hover:text-black cursor-pointer'>
        Back to my system
      </button>
      <button type='button' onClick={onClose} className='mt-3 text-sm font-light font-outfit text-gray-400 dark:text-gray-500 transition-colors hover:text-black dark:hover:text-gray-200 cursor-pointer'>
        Close
      </button>
    </div>
  )
}

export default function MemberWelcome({ onOpenApp, onClose }: { onOpenApp: () => void; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className='fixed inset-0 z-[60] flex items-center justify-center bg-black/30 backdrop-blur-[2px]' onMouseDown={onClose}>
      <div aria-hidden className='pointer-events-none absolute inset-0 z-10 overflow-hidden'>
        {CONFETTI.map((piece, i) => (
          <span
            key={i}
            className={`confetti absolute top-0 ${piece.color}`}
            style={{ left: `${piece.left}%`, width: piece.size, height: piece.size, animationDelay: `${piece.delay}s`, animationDuration: `${piece.duration}s` }}
          />
        ))}
      </div>
      <div onMouseDown={e => e.stopPropagation()} role='dialog' aria-modal='true' aria-label='You’re a member'>
        <MemberWelcomeCard onOpenApp={onOpenApp} onClose={onClose} />
      </div>
    </div>
  )
}
