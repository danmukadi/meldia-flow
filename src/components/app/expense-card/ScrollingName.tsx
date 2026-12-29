'use client'
import { useEffect, useRef, useState } from 'react'

// A card's name on one line. One that doesn't fit scrolls round in a loop, resting at its start each time; one that does
// stays still. With reduced motion a long name is cut with "…" instead.
const GAP = 40, SPEED = 32 // px between the end and the start coming round again, px a second
const REST = 0.2 // of each round, spent resting (the 20% in the keyframes)
const CSS = `
@keyframes name-loop { 0%, 20% { transform: translateX(0); } 100% { transform: translateX(var(--round)); } }
.name-loop { animation: name-loop var(--time) linear infinite; }
@media (prefers-reduced-motion: reduce) {
  .name-loop { animation: none; display: block; overflow: hidden; text-overflow: ellipsis; }
  .name-loop > :last-child { display: none; }
}
`

export default function ScrollingName({ name }: { name: string }) {
  const box = useRef<HTMLSpanElement>(null), text = useRef<HTMLSpanElement>(null)
  const [round, setRound] = useState(0) // how far a round goes, in px (0 = it fits)
  useEffect(() => {
    const outer = box.current, inner = text.current
    if (!outer || !inner) return
    const watch = new ResizeObserver(() => setRound(inner.offsetWidth > outer.clientWidth ? inner.offsetWidth + GAP : 0))
    watch.observe(outer)
    watch.observe(inner)
    return () => watch.disconnect()
  }, [])
  const fade = 'linear-gradient(90deg, black calc(100% - 20px), transparent)'
  return (
    <span ref={box} title={round ? name : undefined} className='block min-w-0 flex-1 overflow-hidden whitespace-pre' style={round ? { maskImage: fade } : undefined}>
      <style>{CSS}</style>
      <span className={round ? 'name-loop flex w-max max-w-none motion-reduce:w-auto' : 'flex'} style={{ '--round': `${-round}px`, '--time': `${round / SPEED / (1 - REST)}s` } as React.CSSProperties}>
        <span ref={text} className='shrink-0 motion-reduce:shrink'>{name}</span>
        {round > 0 && <span aria-hidden className='shrink-0' style={{ paddingLeft: GAP }}>{name}</span>}
      </span>
    </span>
  )
}
