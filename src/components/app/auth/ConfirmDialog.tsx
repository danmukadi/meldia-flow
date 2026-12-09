'use client'

import { useEffect, useState, type ReactNode } from 'react'

// A plain "are you sure?" modal, in the same style as the log out prompt. Escape, a
// click outside or Cancel closes it. `onConfirm` says whether it worked: if not, the
// modal stays open with a message.

export default function ConfirmDialog({ title, children, confirmLabel, busyLabel = 'Working...', danger = false, onCancel, onConfirm }: {
  title: string
  children: ReactNode
  confirmLabel: string
  busyLabel?: string
  danger?: boolean
  onCancel: () => void
  onConfirm: () => Promise<boolean>
}) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onCancel() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onCancel])

  const confirm = async () => {
    setBusy(true)
    setError(false)
    const ok = await onConfirm()
    if (!ok) {
      setBusy(false)
      setError(true)
    }
  }

  return (
    <div className='fixed inset-0 z-[60] flex items-center justify-center bg-black/30 backdrop-blur-[2px]' onMouseDown={onCancel}>
      <div className='w-[380px] rounded-xl bg-white dark:bg-gray-900 p-6 shadow-xl' onMouseDown={e => e.stopPropagation()} role='dialog' aria-modal='true' aria-labelledby='confirm-title'>
        <p id='confirm-title' className='text-lg font-outfit text-black dark:text-gray-200'>{title}</p>
        <p className='mt-1 text-sm font-light font-outfit leading-relaxed text-gray-500 dark:text-gray-400'>{children}</p>
        {error && <p role='alert' className='mt-3 text-xs font-outfit text-red-600'>That didn’t work. Check your connection and try again.</p>}
        <div className='mt-6 flex justify-end gap-2'>
          <button type='button' onClick={onCancel} disabled={busy} className='rounded-full px-4 py-2 text-sm font-outfit text-gray-600 dark:text-gray-300 transition-colors hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer disabled:cursor-wait disabled:opacity-60'>Cancel</button>
          <button
            type='button'
            autoFocus
            onClick={confirm}
            disabled={busy}
            className={`rounded-full px-4 py-2 text-sm font-outfit text-white transition-colors cursor-pointer disabled:cursor-wait disabled:opacity-60 ${danger ? 'bg-red-600 hover:bg-red-700' : 'bg-black dark:bg-gray-200 dark:text-black hover:bg-gray-800 dark:hover:bg-white'}`}
          >
            {busy ? busyLabel : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
