'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { friendlyError, MIN_PASSWORD } from '@/components/app/auth/SignUpPrompt'
import { getBrowserSupabase } from '@/lib/supabase/client'

// Choosing a new password, after following the link in the email. The form only shows for a reset link
// (being signed in isn't enough: Settings asks for the current password). Two kinds of link work:
//   - Supabase's own (`?code=`): it must be opened in the browser it was asked from.
//   - `?token_hash=`, if the email template is changed to it (docs/supabase-setup.md): opens anywhere.
//     It's only used up when the new password is sent, so a mail scanner opening it does no harm, and
//     opening it doesn't sign anyone in. This is the one to use.
// Once the password is changed, every session is signed out: the new password is how you get back in.

type Step = 'checking' | 'ready' | 'bad-link' | 'done'

const INPUT = 'w-full border-b border-gray-300 bg-transparent pb-2 text-base font-outfit text-black outline-none transition-colors placeholder:text-gray-400 focus:border-black dark:border-gray-700 dark:text-gray-200 dark:placeholder:text-gray-600 dark:focus:border-gray-200'
const NOTE = 'mt-6 max-w-sm text-sm font-light font-jetbrains-mono leading-relaxed text-gray-500 dark:text-gray-400'
const BUTTON = 'rounded-full border border-black bg-black px-6 py-3 text-center text-base font-outfit text-white transition-colors hover:bg-gray-800 dark:border-gray-200 dark:bg-gray-200 dark:text-black dark:hover:bg-white'

export default function ResetPasswordForm() {
  const supabase = getBrowserSupabase()
  const [step, setStep] = useState<Step>('checking')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const tokenHash = useRef<string | null>(null)

  useEffect(() => {
    if (!supabase) return
    tokenHash.current = new URLSearchParams(window.location.search).get('token_hash')
    const { data } = supabase.auth.onAuthStateChange(event => {
      if (event === 'PASSWORD_RECOVERY') setStep('ready')
    })
    let timer: number | undefined
    // Supabase reads the link as it starts up, and announces a reset link just after
    supabase.auth.initialize().then(() => {
      timer = window.setTimeout(() => {
        setStep(now => (now !== 'checking' ? now : tokenHash.current ? 'ready' : 'bad-link'))
      }, 50)
    })
    return () => {
      data.subscription.unsubscribe()
      window.clearTimeout(timer)
    }
  }, [supabase])

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!supabase || busy) return
    if (password.length < MIN_PASSWORD) return setError(`Use at least ${MIN_PASSWORD} characters.`)
    if (password !== confirm) return setError('The passwords don’t match.')
    setError(null)
    setBusy(true)
    try {
      if (tokenHash.current) {
        const check = await supabase.auth.verifyOtp({ type: 'recovery', token_hash: tokenHash.current })
        if (check.error) {
          setStep('bad-link')
          setBusy(false)
          return
        }
        tokenHash.current = null // used: a second try goes straight to the change
      }
      const result = await supabase.auth.updateUser({ password })
      if (!result.error) {
        await supabase.auth.signOut() // everywhere, so the new password is needed to get back in
        setStep('done')
      } else setError(result.error.code === 'same_password' ? 'Choose one that’s different from your old password.' : friendlyError(result.error).text)
    } catch {
      setError('Something went wrong on our side. Try again in a moment.')
    }
    setBusy(false)
  }

  if (!supabase) return <p className={NOTE}>Accounts aren’t set up yet.</p>
  if (step === 'checking') return <p className={NOTE}>Checking your link...</p>
  if (step === 'bad-link') {
    return (
      <div className='flex flex-col items-start'>
        <p className={NOTE}>This link didn’t work. It may have expired, been used already, or been opened in a different browser from the one you asked in. Ask for a new one from the app’s sign-in window.</p>
        <Link href='/app' className={`mt-8 ${BUTTON}`}>Open the app</Link>
      </div>
    )
  }
  if (step === 'done') {
    return (
      <div className='flex flex-col items-start'>
        <p className={NOTE}>Your password is changed. Sign in with your new one.</p>
        <Link href='/app' className={`mt-8 ${BUTTON}`}>Open the app</Link>
      </div>
    )
  }
  return (
    <form onSubmit={submit} noValidate className='mt-10 flex w-full max-w-sm flex-col gap-6'>
      <input type='password' autoFocus autoComplete='new-password' aria-label='New password' placeholder='New password' value={password} onChange={e => { setPassword(e.target.value); setError(null) }} className={INPUT} />
      <input type='password' autoComplete='new-password' aria-label='Confirm new password' placeholder='Confirm new password' value={confirm} onChange={e => { setConfirm(e.target.value); setError(null) }} className={INPUT} />
      {error && <p role='alert' className='text-sm font-outfit text-red-500'>{error}</p>}
      <button type='submit' disabled={busy} className={`cursor-pointer disabled:cursor-wait disabled:opacity-60 ${BUTTON}`}>
        {busy ? 'One moment...' : 'Change password'}
      </button>
    </form>
  )
}
