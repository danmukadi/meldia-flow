'use client'

import { useEffect, useState } from 'react'

// Asks before logging out. Same modal style as the sign-up prompt. Escape, a
// click outside, or Cancel closes it.

export default function LogOutConfirm({ onCancel, onConfirm }: {
  onCancel: () => void
  onConfirm: () => Promise<void> | void
}) {
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onCancel() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onCancel])

  const confirm = async () => {
    setBusy(true)
    await onConfirm()
  }

  return (
    <div className='fixed inset-0 z-[60] flex items-center justify-center bg-black/30 backdrop-blur-[2px]' onMouseDown={onCancel}>
      <div
        className='w-[360px] rounded-xl bg-white dark:bg-gray-900 p-6 shadow-xl'
        onMouseDown={(e) => e.stopPropagation()}
        role='dialog'
        aria-modal='true'
        aria-labelledby='log-out-title'
      >
        <p id='log-out-title' className='text-lg font-outfit text-black dark:text-gray-200'>Log out?</p>
        <p className='mt-1 text-sm font-light font-outfit leading-relaxed text-gray-500 dark:text-gray-400'>
          Your system is saved in your account, and it’s cleared from this screen. You’ll find it again when you log back in.
        </p>
        <div className='mt-6 flex justify-end gap-2'>
          <button
            type='button'
            onClick={onCancel}
            disabled={busy}
            className='rounded-full px-4 py-2 text-sm font-outfit text-gray-600 dark:text-gray-300 transition-colors hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer disabled:cursor-wait disabled:opacity-60'
          >
            Cancel
          </button>
          <button
            type='button'
            autoFocus
            onClick={confirm}
            disabled={busy}
            className='rounded-full bg-black dark:bg-gray-200 dark:text-black px-4 py-2 text-sm font-outfit text-white transition-colors hover:bg-gray-800 dark:hover:bg-white cursor-pointer disabled:cursor-wait disabled:opacity-60'
          >
            {busy ? 'Logging out...' : 'Log out'}
          </button>
        </div>
      </div>
    </div>
  )
}
