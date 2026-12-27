'use client'

import { useRef } from 'react'
import Link from 'next/link'
import Goldie, { type GoldieHandle } from '@/components/app/Goldie'
import OnScreen from './OnScreen'

// The last call's button, with Goldie sitting on it: her eyes follow a mouse that comes close, and she hops when it
// (or the keyboard) reaches the button.
export default function StartButton() {
  const goldie = useRef<GoldieHandle>(null)
  const hop = () => goldie.current?.play('hop')
  return (
    <div className='relative shrink-0'>
      <div aria-hidden className='absolute bottom-full left-1/2 -translate-x-1/2'>
        <OnScreen className='h-20 w-20'><Goldie ref={goldie} size={80} watchful /></OnScreen>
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
