'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { useWindowSize } from '@/hooks/useWindowSize'
import IncomeFlowCard from '@/components/app/income-card/IncomeFlowCard'
import JumpstartKey from '@/components/app/JumpstartKey'

// Behind the hero's words: a system in the top right corner and an income in the
// bottom left, joined by the gold link that runs from a system to its income. They
// come in, the line draws itself, and then small lights travel along it. The cards
// are the app's own, so the income's funnel lights and the system's loader are live.

const GOLD = '#facc15'
const MARGIN = 56 // from the page's edges
const NAV_H = 72 // the navbar (4.5rem)
const INCOME = { w: 736, h: 480 } // the app's card sizes, scaled down below
const SYSTEM = { w: 384, h: 80 }

type Point = { x: number; y: number }

// The app's link shape: it leaves each end sideways.
function cable(from: Point, to: Point) {
  const pull = Math.max(80, Math.abs(to.x - from.x) * 0.5)
  return `M ${from.x} ${from.y} C ${from.x + pull} ${from.y}, ${to.x - pull} ${to.y}, ${to.x} ${to.y}`
}

// A card that fades and grows in after `delay`.
// `place` positions and scales it (a transform), the inner box does the coming in.
function Pop({ show, delay, place, children }: { show: boolean; delay: number; place: React.CSSProperties; children: ReactNode }) {
  return (
    <div className='absolute' style={place}>
      <div
        className={`transition-all duration-1000 motion-reduce:transition-none ${show ? 'scale-100 opacity-80' : 'scale-90 opacity-0'}`}
        style={{ transitionDelay: show ? `${delay}ms` : '0ms' }}
      >
        {children}
      </div>
    </div>
  )
}

export default function HeroBackdrop() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setShow(true), 200)
    return () => clearTimeout(timer)
  }, [])

  const size = useWindowSize()
  const vw = size.width || 1440 // (before the browser has measured)
  const vh = size.height || 900

  // smaller on smaller screens
  const k = Math.min(0.9, Math.max(0.45, (vw / 1440) * 0.6))
  const income = { left: MARGIN, top: vh - MARGIN - INCOME.h * k }
  const system = { left: vw - MARGIN - SYSTEM.w * k, top: NAV_H + 56 }
  const from: Point = { x: income.left + (INCOME.w * k) / 2, y: income.top + (INCOME.h * k) / 2 }
  const to: Point = { x: system.left + (SYSTEM.w * k) / 2, y: system.top + (SYSTEM.h * k) / 2 }
  const path = cable(from, to) // drawn under the cards, so it seems to come out of their edges

  return (
    <div className='pointer-events-none absolute inset-0 select-none' aria-hidden='true'>
      <svg className='absolute inset-0' width={vw} height={vh}>
        <path
          d={path}
          pathLength={1}
          fill='none'
          stroke={GOLD}
          strokeWidth={3}
          strokeLinecap='round'
          strokeDasharray={1}
          strokeDashoffset={show ? 0 : 1}
          opacity={0.6}
          style={{ filter: `drop-shadow(0 0 6px ${GOLD}99)`, transition: `stroke-dashoffset 1800ms ease-in-out ${show ? 1200 : 0}ms` }}
        />
        {/* lights travelling along the link, from the income to the system */}
        <g className='motion-reduce:hidden'>
          {[0, 1.6, 3.2].map(offset => (
            <circle key={offset} r={4} fill={GOLD} style={{ filter: `drop-shadow(0 0 6px ${GOLD})` }} opacity={0}>
              <animateMotion dur='4.8s' begin={`${3.2 + offset}s`} repeatCount='indefinite' path={path} />
              <animate attributeName='opacity' values='0;1;1;0' keyTimes='0;0.1;0.9;1' dur='4.8s' begin={`${3.2 + offset}s`} repeatCount='indefinite' />
            </circle>
          ))}
        </g>
      </svg>

      <Pop show={show} delay={200} place={{ left: income.left, top: income.top, transformOrigin: '0 0', transform: `scale(${k})` }}>
        <IncomeFlowCard source='Your paycheck' payAmount={4800} frequency='monthly' />
      </Pop>
      <Pop show={show} delay={600} place={{ left: system.left, top: system.top, transformOrigin: '0 0', transform: `scale(${k})` }}>
        <JumpstartKey systemName='My money' connectedCount={1} />
      </Pop>
    </div>
  )
}
