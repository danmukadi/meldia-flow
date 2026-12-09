'use client'

import type { ReactNode } from 'react'
import { useWindowSize } from '@/hooks/useWindowSize'

// Shows its content at its natural size (`width` x `height`, px), or smaller if the window
// doesn't leave it that much room. `leftReserve` and `rightReserve` are how much of the
// window's width is taken up on each side of it (px). It never shrinks below `minScale` (30% unless told otherwise).

export default function FitToRoom({ width, height, leftReserve = 0, rightReserve = 0, minScale = 0.3, className = '', children }: {
  width: number
  height: number
  leftReserve?: number
  rightReserve?: number
  minScale?: number
  className?: string
  children: ReactNode
}) {
  const { width: windowWidth } = useWindowSize()
  const fit = windowWidth ? Math.min(1, Math.max(minScale, (windowWidth - leftReserve - rightReserve) / width)) : 1

  return (
    <div className={`relative ${className}`} style={{ width: width * fit, height: height * fit }}>
      <div className='absolute left-0 top-0' style={{ width, height, transformOrigin: '0 0', transform: `scale(${fit})` }}>
        {children}
      </div>
    </div>
  )
}
