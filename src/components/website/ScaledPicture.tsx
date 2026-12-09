'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

// A picture drawn at a fixed size (`width` x `height` px, such as an arrangement of the app's cards) and
// scaled down to fit the width it's given, centred. It's only a picture: nothing in it can be clicked.

export default function ScaledPicture({ width, height, children }: { width: number; height: number; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0.5)

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setScale(Math.min(1, entry.contentRect.width / width)))
    if (box.current) observer.observe(box.current)
    return () => observer.disconnect()
  }, [width])

  return (
    <div ref={box} className='w-full' style={{ height: height * scale }}>
      <div className='mx-auto' style={{ width: width * scale }}>
        <div className='pointer-events-none relative select-none text-left text-black' style={{ width, height, transform: `scale(${scale})`, transformOrigin: '0 0' }}>
          {children}
        </div>
      </div>
    </div>
  )
}
