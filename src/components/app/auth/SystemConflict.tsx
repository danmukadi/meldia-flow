'use client'

import { useState } from 'react'

// Shown when someone signs in with a system on screen and one already saved in
// their account: they choose which to keep. No way to dismiss it, so nothing is
// lost by accident: either choice is deliberate.

export default function SystemConflict({ onKeep }: { onKeep: (keep: 'account' | 'mine') => Promise<void> | void }) {
  const [busy, setBusy] = useState<'account' | 'mine' | null>(null)

  const choose = async (keep: 'account' | 'mine') => {
    setBusy(keep)
    await onKeep(keep)
    setBusy(null)
  }

  return (
    <div className='fixed inset-0 z-[60] flex items-center justify-center bg-black/30 backdrop-blur-[2px]'>
      <div className='w-[400px] rounded-xl bg-white dark:bg-gray-900 p-6 shadow-xl' role='dialog' aria-modal='true' aria-labelledby='conflict-title'>
        <p id='conflict-title' className='text-lg font-outfit text-black dark:text-gray-200'>Which system do you want to keep?</p>
        <p className='mt-1 text-sm font-light font-outfit leading-relaxed text-gray-500 dark:text-gray-400'>
          You have a system in this tab, and one saved in your account. Your account holds one system for now.
        </p>
        <div className='mt-6 flex flex-col gap-2'>
          <button
            type='button'
            autoFocus
            disabled={busy !== null}
            onClick={() => choose('account')}
            className='rounded-lg bg-black dark:bg-gray-200 dark:text-black px-4 py-3 text-left text-white transition-colors hover:bg-gray-800 dark:hover:bg-white cursor-pointer disabled:cursor-wait disabled:opacity-60'
          >
            <span className='block text-sm font-outfit'>{busy === 'account' ? 'One moment...' : 'Keep the one in my account'}</span>
            <span className='block text-xs font-light font-outfit text-gray-300 dark:text-gray-600'>The system in this tab is dropped.</span>
          </button>
          <button
            type='button'
            disabled={busy !== null}
            onClick={() => choose('mine')}
            className='rounded-lg bg-gray-100 dark:bg-gray-800 px-4 py-3 text-left text-black dark:text-gray-200 transition-colors hover:bg-gray-200 dark:hover:bg-gray-700 cursor-pointer disabled:cursor-wait disabled:opacity-60'
          >
            <span className='block text-sm font-outfit'>{busy === 'mine' ? 'One moment...' : 'Use the one in this tab'}</span>
            <span className='block text-xs font-light font-outfit text-gray-500 dark:text-gray-400'>It replaces the system saved in your account.</span>
          </button>
        </div>
      </div>
    </div>
  )
}
