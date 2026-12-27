'use client'

import { useRef } from 'react'
import Link from 'next/link'
import Sterling, { type SterlingHandle } from '@/components/app/Sterling'
import OnScreen from './OnScreen'

// The last call's button, with Sterling sitting on it: his eyes follow a mouse that comes close, and he hops when it
// (or the keyboard) reaches the button.
export default function StartButton() {
  const sterling = useRef<SterlingHandle>(null)
  const hop = () => sterling.current?.play('hop')
  return (
    <div className='relative shrink-0'>
      <div aria-hidden className='absolute bottom-full left-1/2 -translate-x-1/2'>
        <OnScreen className='h-20 w-20'><Sterling ref={sterling} size={80} watchful /></OnScreen>
      </div>
      <Link
        href='/app'
        onPointerEnter={e => { if (e.pointerType === 'mouse') hop() }}
        onFocus={e => { if (e.currentTarget.matches(':focus-visible')) hop() }}
        className='block bg-[#2A2205] px-8 py-4 font-geist-mono text-base text-white transition-[transform,background-color] duration-150 hover:bg-[#0B6B4F] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2A2205]'
      >
        Map your flow, free
      </Link>
    </div>
  )
}
