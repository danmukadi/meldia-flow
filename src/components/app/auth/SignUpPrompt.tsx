'use client'

import { useState } from 'react'
import { getBrowserSupabase } from '@/lib/supabase/client'

// Asks a guest to sign up (or sign in): after their free runs, or when they try
// to save. Email + password through Supabase Auth. Basic styling for now, to be
// designed.

export type SignUpReason = 'runs' | 'save'

const COPY: Record<SignUpReason, { title: string; note: string }> = {
  runs: { title: 'Keep going with a free account', note: "You've used your free runs. Sign up to keep running your system and save it." },
  save: { title: 'Sign up to save your system', note: 'Saving keeps your system safe and lets you come back to it anytime.' },
}

export default function SignUpPrompt({ reason, onClose, onSignedIn }: {
  reason: SignUpReason
  onClose: () => void
  onSignedIn: () => void // signed in (or signed up with no email confirmation needed)
}) {
  const [mode, setMode] = useState<'sign-up' | 'sign-in'>('sign-up')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ tone: 'error' | 'info'; text: string } | null>(null)
  const supabase = getBrowserSupabase()

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!supabase) return
    setBusy(true)
    setMessage(null)
    if (mode === 'sign-up') {
      const { data, error } = await supabase.auth.signUp({ email, password })
      if (error) setMessage({ tone: 'error', text: error.message })
      else if (data.session) onSignedIn()
      // email confirmation is on: they finish from their inbox
      else setMessage({ tone: 'info', text: 'Check your email to confirm your account, then sign in.' })
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) setMessage({ tone: 'error', text: error.message })
      else onSignedIn()
    }
    setBusy(false)
  }

  return (
    <div className='fixed inset-0 z-[60] flex items-center justify-center bg-black/30 backdrop-blur-[2px]' onMouseDown={onClose}>
      <div
        className='w-[360px] rounded-xl bg-white p-6 shadow-xl'
        onMouseDown={(e) => e.stopPropagation()}
        role='dialog'
        aria-modal='true'
        aria-labelledby='sign-up-title'
      >
        <div className='flex items-start justify-between gap-4'>
          <div>
            <p id='sign-up-title' className='text-lg font-outfit text-black'>{mode === 'sign-up' ? COPY[reason].title : 'Welcome back'}</p>
            <p className='mt-1 text-xs font-jetbrains-mono font-extralight leading-relaxed text-gray-500'>
              {mode === 'sign-up' ? COPY[reason].note : 'Sign in to keep going and save your system.'}
            </p>
          </div>
          <button
            type='button'
            title='Close'
            onClick={onClose}
            className='flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-gray-400 transition-colors hover:bg-gray-100 hover:text-black cursor-pointer'
          >
            <i className='bx bx-x text-base'></i>
          </button>
        </div>

        {!supabase ? (
          <p className='mt-5 text-xs font-jetbrains-mono text-gray-500'>Accounts aren&apos;t set up yet.</p>
        ) : (
          <form onSubmit={submit} className='mt-5 flex flex-col gap-4'>
            <input
              type='email'
              required
              autoFocus
              autoComplete='email'
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder='Email'
              className='w-full border-b border-gray-200 bg-transparent pb-1.5 text-sm font-outfit text-black placeholder:text-gray-300 outline-none focus:border-black transition-colors'
            />
            <input
              type='password'
              required
              minLength={6}
              autoComplete={mode === 'sign-up' ? 'new-password' : 'current-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder='Password'
              className='w-full border-b border-gray-200 bg-transparent pb-1.5 text-sm font-outfit text-black placeholder:text-gray-300 outline-none focus:border-black transition-colors'
            />
            {message && (
              <p className={`text-xs font-jetbrains-mono ${message.tone === 'error' ? 'text-red-500' : 'text-gray-600'}`}>{message.text}</p>
            )}
            <button
              type='submit'
              disabled={busy}
              className='rounded-full bg-black py-2 text-xs font-jetbrains-mono text-white transition-colors hover:bg-gray-800 cursor-pointer disabled:cursor-wait disabled:opacity-60'
            >
              {busy ? 'One moment...' : mode === 'sign-up' ? 'Sign up' : 'Sign in'}
            </button>
            <button
              type='button'
              onClick={() => { setMode(mode === 'sign-up' ? 'sign-in' : 'sign-up'); setMessage(null) }}
              className='self-center text-xs font-jetbrains-mono text-gray-500 transition-colors hover:text-black cursor-pointer'
            >
              {mode === 'sign-up' ? 'Already have an account? Sign in' : 'New here? Sign up'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
