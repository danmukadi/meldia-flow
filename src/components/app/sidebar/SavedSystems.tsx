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

export default function SavedSystems({ systems, activeId, isSignedIn, isLoading, canStartNew, onStartNew, onOpen, onRename, onDelete, limit }: {
  systems: SavedSystem[]
  activeId: string | null
  isSignedIn: boolean
  isLoading: boolean
  canStartNew: boolean // there's something on screen to start over from
  onStartNew: () => void
  onOpen: (id: string) => void
  onRename: (system: SavedSystem) => void
  onDelete: (system: SavedSystem) => void
  limit: number // how many this account can keep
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
      <div className='mb-3 flex items-center justify-between'>
        <p className='text-xs font-jetbrains-mono text-gray-400 dark:text-gray-500 font-extralight'>
          Saved Systems{isSignedIn && systems.length > 0 ? ` · ${systems.length}/${limit}` : ''}
        </p>
        {canStartNew && (
          <button
            type='button'
            onClick={onStartNew}
            className='flex items-center gap-1 rounded-full px-2 py-1 text-xs font-outfit text-gray-500 dark:text-gray-400 transition-colors hover:bg-blue-100 dark:hover:bg-blue-500/20 hover:text-blue-600 cursor-pointer'
          >
            <i className='bx bx-sitemap text-sm'></i>
            New system
          </button>
        )}
      </div>
      {!isSignedIn ? (
        <p className='text-xs font-jetbrains-mono font-extralight leading-relaxed text-gray-400 dark:text-gray-500'>
          Your system isn’t saved. Sign up to keep it and come back to it anytime.
        </p>
      ) : isLoading && systems.length === 0 ? (
        <p className='text-xs font-jetbrains-mono font-extralight text-gray-400 dark:text-gray-500'>Loading...</p>
      ) : systems.length === 0 ? (
        <p className='text-xs font-jetbrains-mono font-extralight leading-relaxed text-gray-400 dark:text-gray-500'>
          Nothing saved yet. Your system saves itself as you work.
        </p>
      ) : (
        <div className='flex flex-col'>
          {systems.map((system) => {
            const active = system.id === activeId
            return (
              <div
                key={system.id}
                className={`group flex items-center transition-colors ${active ? 'bg-gray-100 dark:bg-gray-800' : 'hover:bg-gray-100 dark:hover:bg-gray-800'}`}
              >
                <button
                  type='button'
                  onClick={() => onOpen(system.id)}
                  disabled={active}
                  className={`flex min-w-0 flex-1 items-center gap-3 p-3 text-left ${active ? 'cursor-default' : 'cursor-pointer'}`}
                >
                  <i className={`bx ${active ? 'bxs-folder-open text-black dark:text-gray-200' : 'bx-folder text-gray-500 dark:text-gray-400'} text-lg`}></i>
                  <div className='min-w-0 flex-1'>
                    <p className='truncate text-sm font-outfit'>{system.name}</p>
                    <p className='text-xs font-jetbrains-mono text-gray-400 dark:text-gray-500 font-extralight'>
                      {active ? 'Open now · ' : ''}Saved {now === null ? '' : savedAgo(system.updatedAt, now)}
                    </p>
                  </div>
                </button>
                <div className='mr-2 flex shrink-0 gap-0.5 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100'>
                  <button
                    type='button'
                    onClick={() => onRename(system)}
                    aria-label={`Rename ${system.name}`}
                    className='flex h-7 w-7 items-center justify-center rounded-full text-gray-400 dark:text-gray-500 transition-colors hover:bg-white dark:hover:bg-gray-900 hover:text-black dark:hover:text-gray-200 cursor-pointer'
                  >
                    <i className='bx bx-edit-alt text-base'></i>
                  </button>
                  <button
                    type='button'
                    onClick={() => onDelete(system)}
                    aria-label={`Delete ${system.name}`}
                    className='flex h-7 w-7 items-center justify-center rounded-full text-gray-400 dark:text-gray-500 transition-colors hover:bg-red-100 dark:hover:bg-red-500/20 hover:text-red-600 cursor-pointer'
                  >
                    <i className='bx bx-trash text-base'></i>
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
