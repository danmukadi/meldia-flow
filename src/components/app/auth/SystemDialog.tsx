'use client'

import { useEffect, useState, type ReactNode } from 'react'

// The small modals for working with saved systems: starting a new one (guest, full
// account), renaming, and deleting. Same style as the log out prompt. Escape, a
// click outside, or Cancel closes them.

export type SystemDialogState =
  | { type: 'new-guest' } // a guest's system isn't saved, so it would be lost
  | { type: 'new-replace' } // a free account keeps one system: the new one takes its place
  | { type: 'new-full' } // a subscribed account is at its limit
  | { type: 'rename'; id: string; name: string }
  | { type: 'delete'; id: string; name: string; isOpen: boolean }

function Shell({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className='fixed inset-0 z-[60] flex items-center justify-center bg-black/30 backdrop-blur-[2px]' onMouseDown={onClose}>
      <div
        className='w-[380px] rounded-xl bg-white dark:bg-gray-900 p-6 shadow-xl'
        onMouseDown={(e) => e.stopPropagation()}
        role='dialog'
        aria-modal='true'
        aria-labelledby='system-dialog-title'
      >
        <p id='system-dialog-title' className='text-lg font-outfit text-black dark:text-gray-200'>{title}</p>
        {children}
      </div>
    </div>
  )
}

const bodyClass = 'mt-1 text-sm font-light font-outfit leading-relaxed text-gray-500 dark:text-gray-400'
const cancelClass = 'rounded-full px-4 py-2 text-sm font-outfit text-gray-600 dark:text-gray-300 transition-colors hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer disabled:cursor-wait disabled:opacity-60'
const confirmClass = (danger: boolean) =>
  `rounded-full px-4 py-2 text-sm font-outfit text-white transition-colors cursor-pointer disabled:cursor-wait disabled:opacity-60 ${danger ? 'bg-red-600 hover:bg-red-700' : 'bg-black dark:bg-gray-200 dark:text-black hover:bg-gray-800 dark:hover:bg-white'}`

export default function SystemDialog({ dialog, limit, onClose, onStartNew, onSignUp, onRename, onDelete }: {
  dialog: SystemDialogState
  limit: number // how many systems this account can keep
  onClose: () => void
  onStartNew: (replace: boolean) => Promise<void>
  onSignUp: () => void
  onRename: (id: string, name: string) => Promise<boolean>
  onDelete: (id: string) => Promise<boolean>
}) {
  const [busy, setBusy] = useState(false)
  const [name, setName] = useState(dialog.type === 'rename' ? dialog.name : '')
  const [error, setError] = useState<string | null>(null)

  // run an action; the dialog stays open (with a message) if it didn't work
  const run = async (action: () => Promise<boolean | void>) => {
    setBusy(true)
    setError(null)
    const ok = await action()
    if (ok === false) {
      setBusy(false)
      setError('That didn’t work. Check your connection and try again.')
    }
  }

  if (dialog.type === 'new-full') {
    return (
      <Shell title='Your account is full' onClose={onClose}>
        <p className={bodyClass}>
          You’ve saved {limit} systems, which is the most an account can keep. Delete one from the Saved Systems list to make room for a new one.
        </p>
        <div className='mt-6 flex justify-end'>
          <button type='button' autoFocus onClick={onClose} className={confirmClass(false)}>Got it</button>
        </div>
      </Shell>
    )
  }

  if (dialog.type === 'rename') {
    const submit = () => {
      const clean = name.trim()
      if (!clean) {
        setError('Give it a name.')
        return
      }
      if (clean === dialog.name) {
        onClose()
        return
      }
      run(async () => {
        const ok = await onRename(dialog.id, clean)
        if (ok) onClose()
        return ok
      })
    }
    return (
      <Shell title='Rename system' onClose={onClose}>
        <form noValidate onSubmit={(e) => { e.preventDefault(); submit() }}>
          <label htmlFor='rename-system' className={bodyClass}>What would you like to call it?</label>
          <input
            id='rename-system'
            autoFocus
            maxLength={64}
            value={name}
            onChange={(e) => { setName(e.target.value); setError(null) }}
            onFocus={(e) => e.currentTarget.select()}
            aria-invalid={!!error}
            className={`mt-3 w-full rounded-lg border px-3 py-2 text-sm font-outfit text-black dark:text-gray-200 outline-none transition-colors ${error ? 'border-red-400' : 'border-gray-200 dark:border-gray-800 focus:border-black dark:focus:border-gray-200'}`}
          />
          {error && <p role='alert' className='mt-2 text-xs font-outfit text-red-600'>{error}</p>}
          <div className='mt-6 flex justify-end gap-2'>
            <button type='button' onClick={onClose} disabled={busy} className={cancelClass}>Cancel</button>
            <button type='submit' disabled={busy} className={confirmClass(false)}>{busy ? 'Saving...' : 'Rename'}</button>
          </div>
        </form>
      </Shell>
    )
  }

  const content = {
    'new-guest': {
      title: 'Start a new system?',
      confirm: 'Start new',
      danger: false,
      body: (
        <>
          This clears everything on screen. Your current system isn’t saved, so it will be gone.{' '}
          <button type='button' onClick={onSignUp} className='text-black dark:text-gray-200 underline underline-offset-2 cursor-pointer'>Sign up to keep it</button>
          {' '}first if you’d like it back later.
        </>
      ),
      action: () => onStartNew(false),
    },
    'new-replace': {
      title: 'Replace your saved system?',
      confirm: 'Replace it',
      danger: true,
      body: <>Your plan keeps {limit} saved system, so a new one takes its place. The system you have saved now will be deleted. Subscribe to keep up to 20.</>,
      action: () => onStartNew(true),
    },
    delete: {
      title: dialog.type === 'delete' ? `Delete “${dialog.name}”?` : '',
      confirm: 'Delete',
      danger: true,
      body: (
        <>
          It’s removed from your account for good, and that can’t be undone.
          {dialog.type === 'delete' && dialog.isOpen ? ' It’s open now, so the screen will go blank.' : ''}
        </>
      ),
      action: () => (dialog.type === 'delete' ? onDelete(dialog.id) : Promise.resolve(true)),
    },
  }[dialog.type]

  return (
    <Shell title={content.title} onClose={onClose}>
      <p className={bodyClass}>{content.body}</p>
      {error && <p role='alert' className='mt-3 text-xs font-outfit text-red-600'>{error}</p>}
      <div className='mt-6 flex justify-end gap-2'>
        <button type='button' onClick={onClose} disabled={busy} className={cancelClass}>Cancel</button>
        <button
          type='button'
          autoFocus
          disabled={busy}
          onClick={() => run(async () => {
            const ok = await content.action()
            if (ok !== false) onClose()
            return ok
          })}
          className={confirmClass(content.danger)}
        >
          {busy ? 'Working...' : content.confirm}
        </button>
      </div>
    </Shell>
  )
}
