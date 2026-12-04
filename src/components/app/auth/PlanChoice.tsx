'use client'

import { useState } from 'react'
import { PRICING, YEARLY_SAVINGS_PERCENT } from '@/lib/pricing'
import Goldie from '../Goldie'

// The wall: shown when someone has used their free runs. A guest chooses between
// a free account and being a member, side by side, with membership the one we
// lean on (a free account only gets 2 runs, so signing up first just leads to a
// second wall). A free account sees the member card alone.
// See docs/funnel.md. Design page: /app/test-plans.

type Variant = 'guest' | 'free'

// What each plan gets, in the same order so the rows line up across the cards.
const ROWS = [
  { label: 'Add your whole system', free: 'Yes', member: 'Yes' },
  { label: 'Saved systems', free: '1', member: 'Up to 20' },
  { label: 'Runs', free: '2 in total', member: 'Unlimited' },
]

function Row({ label, value, member }: { label: string; value: string; member?: boolean }) {
  return (
    <div className='flex items-start gap-2.5 py-2.5'>
      <i className={`bx bx-check mt-0.5 text-lg ${member ? 'text-mygold' : 'text-gray-400'}`}></i>
      <div>
        <p className='text-xs font-light font-outfit text-gray-400'>{label}</p>
        <p className={`text-base font-outfit ${member ? 'text-white' : 'text-black'}`}>{value}</p>
      </div>
    </div>
  )
}

export function MemberCard({ onSubscribe, lead, notice }: { onSubscribe: () => void; lead?: boolean; notice?: string }) {
  const [yearly, setYearly] = useState(false)
  return (
    <div className={`relative flex flex-col rounded-2xl bg-black p-6 text-white shadow-xl ${lead ? '' : 'sm:-my-2 sm:py-8'}`}>
      <span className='absolute -top-3 left-6 rounded-full bg-mygold px-3 py-1 text-xs font-outfit text-black'>Best value</span>
      <p className='text-sm font-outfit text-gray-400'>Member</p>
      <p className='mt-1 flex items-baseline gap-1.5'>
        <span className='font-sans-flex text-4xl font-medium tabular-nums tracking-tight'>${yearly ? PRICING.yearly.price : PRICING.monthly.price}</span>
        <span className='text-sm font-light font-outfit text-gray-400'>{yearly ? 'a year' : 'a month'}</span>
      </p>

      {/* monthly or yearly */}
      <div className='mt-3 inline-flex self-start rounded-full bg-white/10 p-0.5 text-xs font-outfit'>
        {([['Monthly', false], ['Yearly', true]] as const).map(([label, isYearly]) => (
          <button
            key={label}
            type='button'
            onClick={() => setYearly(isYearly)}
            className={`rounded-full px-3 py-1 transition-colors cursor-pointer ${yearly === isYearly ? 'bg-white text-black' : 'text-gray-300 hover:text-white'}`}
          >
            {label}
          </button>
        ))}
      </div>
      <p className='mt-2 h-4 text-xs font-light font-outfit text-mygold'>{yearly ? `Save ${YEARLY_SAVINGS_PERCENT}% against monthly` : ''}</p>

      <div className='mt-3 divide-y divide-white/10 border-t border-white/10'>
        {ROWS.map(row => <Row key={row.label} label={row.label} value={row.member} member />)}
      </div>

      <div className='mt-auto pt-6'>
        <button
          type='button'
          onClick={onSubscribe}
          className='w-full rounded-full bg-mygold py-3 text-sm font-outfit font-medium text-black transition-colors hover:bg-white cursor-pointer'
        >
          Subscribe
        </button>
        {notice && <p role='status' className='mt-3 text-center text-xs font-light font-outfit text-mygold'>{notice}</p>}
      </div>
    </div>
  )
}

export default function PlanChoice({ variant, notice, onSignUp, onSubscribe, onClose }: {
  variant: Variant
  notice?: string // shown under Subscribe (for now: payments aren't open yet)
  onSignUp: () => void
  onSubscribe: () => void
  onClose: () => void
}) {
  const guest = variant === 'guest'
  return (
    <div className={`rounded-2xl bg-white p-8 shadow-xl ${guest ? 'w-[640px]' : 'w-[400px]'}`}>
      <div className='flex items-center gap-3'>
        <Goldie size={28} />
        <p className='text-2xl font-outfit leading-tight text-black'>{guest ? 'That was your free run.' : 'You’ve used your 2 free runs.'}</p>
      </div>
      <p className='mt-2 text-sm font-light font-outfit leading-relaxed text-gray-500'>
        {guest ? 'Choose how you’d like to keep going.' : 'Subscribe to keep running your system, and to save up to 20 of them.'}
      </p>

      {guest ? (
        <div className='mt-8 grid grid-cols-2 items-stretch gap-4'>
          {/* The free account: honest, and quieter */}
          <div className='flex flex-col rounded-2xl border-[0.5px] border-gray-200 bg-gray-50 p-6'>
            <p className='text-sm font-outfit text-gray-500'>Free account</p>
            <p className='mt-1 flex items-baseline gap-1.5'>
              <span className='font-sans-flex text-4xl font-medium tabular-nums tracking-tight text-black'>$0</span>
            </p>
            <div className='mt-[3.75rem] divide-y divide-gray-200 border-t border-gray-200'>
              {ROWS.map(row => <Row key={row.label} label={row.label} value={row.free} />)}
            </div>
            <div className='mt-auto pt-6'>
              <button
                type='button'
                onClick={onSignUp}
                className='w-full rounded-full border border-gray-300 bg-white py-3 text-sm font-outfit text-gray-700 transition-colors hover:border-black hover:text-black cursor-pointer'
              >
                Sign up free
              </button>
            </div>
          </div>
          <MemberCard onSubscribe={onSubscribe} notice={notice} />
        </div>
      ) : (
        <div className='mt-8'>
          <MemberCard onSubscribe={onSubscribe} notice={notice} lead />
        </div>
      )}

      <div className='mt-6 flex justify-center'>
        <button type='button' onClick={onClose} className='text-sm font-light font-outfit text-gray-400 transition-colors hover:text-black cursor-pointer'>
          Not now
        </button>
      </div>
    </div>
  )
}
