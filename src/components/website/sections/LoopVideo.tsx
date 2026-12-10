'use client'

import { useEffect, useRef } from 'react'

// A screen recording (How it works, Benefits): silent, on a loop, playing only while it's on
// screen (so it isn't fetched in full until then). With motion turned down it doesn't start by itself and
// has the usual play controls instead. The frame's shape is `shape` (by default the one the three steps share,
// whatever theirs is): the recording is fitted inside, and `backdrop` (its own background colour) fills the rest.

export default function LoopVideo({ src, backdrop, label, shape = 'aspect-[1468/1080]' }: { src: string; backdrop: string; label: string; shape?: string }) {
  const video = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const element = video.current
    if (!element) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      element.controls = true
      return
    }
    element.muted = true // browsers only let a muted video start by itself
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) element.play().catch(() => { element.controls = true })
        else element.pause()
      },
      { threshold: 0.4 },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return (
    <video
      ref={video}
      src={src}
      muted
      loop
      playsInline
      preload='metadata'
      aria-label={label}
      className={`block ${shape} w-full rounded-xl border border-gray-200 object-contain dark:border-gray-700 ${backdrop}`}
    />
  )
}
