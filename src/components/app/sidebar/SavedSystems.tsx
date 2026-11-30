'use client'

import { useEffect, useState } from 'react'

// The sidebar's Saved Systems list: the signed-in user's systems from their
// account, newest first, each with when it was last saved. The system that's
// open now is marked. Guests see a nudge to sign up instead.

export interface SavedSystem {
  id: string
  name: string
  updatedAt: string // ISO date
}

// "just now", "5 min ago", "3 h ago", "2 days ago", then the date.
function savedAgo(iso: string, now: number) {
  const seconds = Math.max(0, (now - new Date(iso).getTime()) / 1000)
  if (seconds < 60) return 'just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days} day${days === 1 ? '' : 's'} ago`
  return new Date(iso).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function SavedSystems({ systems, activeId, isSignedIn, isLoading }: {
  systems: SavedSystem[]
  activeId: string | null
  isSignedIn: boolean
  isLoading: boolean
}) {
  // The current time, read in the browser only (never while the page is being
  // prerendered), then every minute so "5 min ago" stays true.
  const [now, setNow] = useState<number | null>(null)
  useEffect(() => {
    const tick = () => setNow(Date.now())
    const first = setTimeout(tick, 0)
    const id = setInterval(tick, 60_000)
    return () => {
      clearTimeout(first)
      clearInterval(id)
    }
  }, [])

  return (
    <div className='mt-[2rem]'>
      <p className='text-xs font-jetbrains-mono text-gray-400 font-extralight mb-3'>Saved Systems</p>
      {!isSignedIn ? (
        <p className='text-xs font-jetbrains-mono font-extralight leading-relaxed text-gray-400'>
          Sign up to save your systems and come back to them anytime.
        </p>
      ) : isLoading && systems.length === 0 ? (
        <p className='text-xs font-jetbrains-mono font-extralight text-gray-400'>Loading...</p>
      ) : systems.length === 0 ? (
        <p className='text-xs font-jetbrains-mono font-extralight leading-relaxed text-gray-400'>
          Nothing saved yet. Press Save in the Command Center.
        </p>
      ) : (
        <div className='flex flex-col'>
          {systems.map((system) => {
            const active = system.id === activeId
            return (
              <div
                key={system.id}
                className={`flex items-center gap-3 p-3 transition-colors cursor-pointer ${active ? 'bg-gray-100' : 'hover:bg-gray-100'}`}
              >
                <i className={`bx ${active ? 'bxs-folder-open text-black' : 'bx-folder text-gray-500'} text-lg`}></i>
                <div className='min-w-0 flex-1'>
                  <p className='truncate text-sm font-outfit'>{system.name}</p>
                  <p className='text-xs font-jetbrains-mono text-gray-400 font-extralight'>
                    {active ? 'Open now · ' : ''}Saved {now === null ? '' : savedAgo(system.updatedAt, now)}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
