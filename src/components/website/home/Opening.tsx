'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import Preloader from './Preloader'

// The preloader over the homepage, once a visit (a visit = this browser tab). It covers the page from the very first
// paint, plays at least until "Meldia flow" has been read, and lifts once the page has loaded. The page is all there
// underneath, for search engines too. If the page's code never arrives, preloader.css takes the white away by itself.
const KEY = 'meldia-opening-seen'
const READ = 2850 // ms into the loop: just before "flow" tucks back in
const AT_MOST = 6000 // ms after opening the page: lift even if something is still loading

const seen = () => {
  try { return sessionStorage.getItem(KEY) === '1' } catch { return false }
}
const never = () => () => {}

// Runs while the page is still being read in, so a second visit never sees a flash of white
const HIDE_IF_SEEN = `try{if(sessionStorage.getItem('${KEY}')==='1')document.currentScript.previousElementSibling.hidden=true}catch(e){}`

export default function Opening() {
  const skip = useSyncExternalStore(never, seen, () => false)
  const [state, setState] = useState<'looping' | 'leaving' | 'gone'>('looping')
  const cover = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (skip) return
    let timer: ReturnType<typeof setTimeout>
    const lift = () => {
      clearTimeout(timer)
      // the loop has been going since the first paint, so ask it how far it is (it stands still with "reduce motion")
      const line = cover.current?.querySelector('.preloader-line')?.getAnimations()[0]
      const played = line ? Number(line.currentTime ?? 0) : READ - 1200
      timer = setTimeout(() => setState('leaving'), Math.max(0, READ - played))
    }
    if (document.readyState === 'complete') lift()
    else {
      window.addEventListener('load', lift, { once: true })
      timer = setTimeout(lift, Math.max(0, AT_MOST - performance.now()))
    }
    return () => { clearTimeout(timer); window.removeEventListener('load', lift) }
  }, [skip])

  // Nothing to scroll until it's gone. Done here, not in the CSS, so the page can't be left stuck without its code.
  useEffect(() => {
    if (skip || state === 'gone') return
    const page = document.documentElement
    page.style.overflow = 'hidden'
    return () => { page.style.overflow = '' }
  }, [skip, state])

  if (skip || state === 'gone') return null
  return (
    <>
      <Preloader
        ref={cover}
        opening
        leaving={state === 'leaving'}
        onGone={() => {
          try { sessionStorage.setItem(KEY, '1') } catch {}
          setState('gone')
        }}
      />
      <script
        type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'}
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: HIDE_IF_SEEN }}
      />
      <noscript><style>{'.preloader{display:none}'}</style></noscript>
    </>
  )
}
