'use client'

import { useEffect, useState, type ReactNode } from 'react'
import JumpstartKey from '@/components/app/JumpstartKey'
import ConnectorOrb from '@/components/app/income-card/ConnectorOrb'

// The top of the hero: a system with a glowing gold dot on its bottom edge, top centre, and a lone
// node below it. A moment after the page appears, the gold dot connects to the node by itself: a
// gold line draws down between them and the node lights up. The hero's words (this component's
// children, if any) are on screen from the start: the animation plays above them, it doesn't hold
// them back. With no children it's just the animation, with the room it needs above whatever comes next.

const GOLD = '#facc15'
const SYSTEM_TOP = 96 // px from the top of the page (below the navbar)
const SYSTEM_HEIGHT = 80
const DOT_Y = SYSTEM_TOP + SYSTEM_HEIGHT // the gold dot is on the card's bottom edge
const NODE_Y = DOT_Y + 64 // the node, this far below it
const WORDS_TOP = NODE_Y + 44 // the words start under the node

const START_MS = 900 // before it connects by itself
const DRAW_MS = 1300 // how long the line takes to draw

type Phase = 'waiting' | 'drawing' | 'connected'

// `light`: for a white page, otherwise for a black one
export default function HeroFlow({ children, light = false }: { children?: ReactNode; light?: boolean }) {
  const [phase, setPhase] = useState<Phase>('waiting')

  useEffect(() => {
    const start = setTimeout(() => setPhase('drawing'), START_MS)
    const done = setTimeout(() => setPhase('connected'), START_MS + DRAW_MS)
    return () => {
      clearTimeout(start)
      clearTimeout(done)
    }
  }, [])

  const drawing = phase !== 'waiting'
  const connected = phase === 'connected'

  return (
    <div className='relative flex flex-col items-center'>
      {/* the system, with the gold dot on its bottom edge */}
      <div className='absolute left-1/2 -translate-x-1/2' style={{ top: SYSTEM_TOP }}>
        <JumpstartKey systemName='My money' connectedCount={connected ? 1 : 0} orb={<ConnectorOrb tone='gold' disabled />} orbSide='bottom' />
      </div>

      {/* the line between them, drawing itself down */}
      <svg className='pointer-events-none absolute left-1/2 -translate-x-1/2 overflow-visible' style={{ top: DOT_Y }} width={6} height={NODE_Y - DOT_Y} aria-hidden='true'>
        <path
          d={`M 3 0 V ${NODE_Y - DOT_Y}`}
          pathLength={1}
          fill='none'
          stroke={GOLD}
          strokeWidth={3}
          strokeLinecap='round'
          strokeDasharray={1}
          strokeDashoffset={drawing ? 0 : 1}
          style={{ filter: `drop-shadow(0 0 6px ${GOLD}99)`, transition: `stroke-dashoffset ${DRAW_MS}ms ease-in-out` }}
        />
      </svg>

      {/* the lone node: it lights up gold once the line reaches it */}
      <div
        className={`absolute left-1/2 flex h-9 w-9 -translate-x-1/2 items-center justify-center rounded-full border transition-all duration-500 ${connected ? 'scale-110 border-yellow-400 bg-yellow-400/10' : `border-dashed ${light ? 'border-gray-400' : 'border-gray-500'}`}`}
        style={{ top: NODE_Y - 18 }}
        aria-hidden='true'
      >
        {!drawing && <span className='absolute inline-flex h-full w-full animate-ping rounded-full border border-gray-500 opacity-60' />}
        <span className={`h-3.5 w-3.5 rounded-full transition-colors duration-500 ${connected ? 'bg-[radial-gradient(circle_at_35%_30%,#fef9c3,#facc15_45%,#a16207)] shadow-[0_0_10px_rgba(250,204,21,0.8)]' : 'bg-gray-500'}`} />
      </div>

      {/* the words (and whatever goes with them): there from the start, so nobody waits for the animation.
          They're in the flow of the page, so the page grows with them. */}
      <div className='w-[44rem] max-w-[calc(100%-22rem)] min-w-[26rem]' style={{ marginTop: WORDS_TOP }}>
        {children}
      </div>
    </div>
  )
}
