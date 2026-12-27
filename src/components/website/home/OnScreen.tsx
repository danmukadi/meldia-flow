'use client'

import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react'

// Nothing on this page animates while it can't be seen. The app's little animations have no off switch, so what's in
// them is simply left out until its place is on the screen, and again once it has gone.

export function useOnScreen(ref: RefObject<Element | null>) {
  const [on, setOn] = useState(false)
  useEffect(() => {
    if (!ref.current) return
    const seen = new IntersectionObserver(([e]) => setOn(e.isIntersecting))
    seen.observe(ref.current)
    return () => seen.disconnect()
  }, [ref])
  return on
}

// Give it a size, so the page doesn't move when its content comes and goes.
export default function OnScreen({ className, style, children }: { className?: string; style?: CSSProperties; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  const on = useOnScreen(box)
  return <div ref={box} className={className} style={style}>{on && children}</div>
}
