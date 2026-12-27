'use client'

import { useEffect, useState, type ReactNode } from 'react'
import type { AuthError } from '@supabase/supabase-js'
import { getBrowserSupabase } from '@/lib/supabase/client'
import { sourceFromCookie } from '@/lib/linkSource'
import { HEARD_FROM, HEARD_FROM_QUESTION } from '@/lib/heardFrom'
import { GUEST_LIMITS } from '@/lib/flow/constants'

// Asks a guest to sign up (or sign in): when they try to save, hit the most a
// guest can add, or want a true result. Email + password through Supabase Auth.
// A small modal over the app: for v1 there's no sign-up page (docs/funnel.md).
// Fields are checked as they go and again on submit, with a message under each
// one that needs fixing; the server's own errors are put in plain words.
// "Forgot password?" emails a link to /reset-password.

export type SignUpReason = 'save' | 'limit' | 'result' | 'login' | 'runs' | 'subscribe'

const COPY: Record<SignUpReason, { title: string; note: string }> = {
  save: { title: 'Sign up to save your system', note: 'Saving keeps your system safe and lets you come back to it anytime.' },
  // a guest hit the most they can add
  limit: {
    title: 'Add the rest of your system',
    note: `Guests can add ${GUEST_LIMITS.income} income, ${GUEST_LIMITS.expense} expenses and ${GUEST_LIMITS.saving} saving, and no groups of expenses. Sign up free to add everything and keep it.`,
  },
  // from the guest result
  result: { title: 'Get a true result', note: 'Your result only covers what you’ve added so far. Sign up free to add the rest of your system and keep it.' },
  // a guest used their run and chose a free account
  runs: { title: 'Sign up to run it again', note: 'A free account gets 2 runs and keeps one system, with no limit on what you add to it.' },
  // a guest chose to subscribe: that needs an account first
  subscribe: { title: 'Create your account first', note: 'A subscription belongs to an account. Sign up, then you’ll go on to checkout.' },
  // opened from the log in button: it starts on signing in
  login: { title: 'Create your free account', note: 'Saving keeps your system safe and lets you come back to it anytime.' },
}

type Mode = 'sign-up' | 'sign-in' | 'forgot'
type Fields = { name: string; email: string; password: string; confirm: string }
type FieldName = keyof Fields
type Errors = Partial<Record<FieldName, string>>
type FormError = { text: string; switchTo?: Mode }

export const MIN_PASSWORD = 8
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const FIELD_ORDER: FieldName[] = ['name', 'email', 'password', 'confirm']

function validate(mode: Mode, f: Fields): Errors {
  const errors: Errors = {}
  if (mode === 'sign-up' && !f.name.trim()) errors.name = 'Tell us what to call you.'
  if (!f.email.trim()) errors.email = 'Enter your email.'
  else if (!EMAIL_PATTERN.test(f.email.trim())) errors.email = 'That doesn’t look like an email address.'
  if (mode === 'forgot') return errors
  if (!f.password) errors.password = mode === 'sign-up' ? 'Choose a password.' : 'Enter your password.'
  else if (mode === 'sign-up' && f.password.length < MIN_PASSWORD) errors.password = `Use at least ${MIN_PASSWORD} characters.`
  if (mode === 'sign-up') {
    if (!f.confirm) errors.confirm = 'Type your password again.'
    else if (f.confirm !== f.password) errors.confirm = 'The passwords don’t match.'
  }
  return errors
}

// What Supabase says, in plain words.
export function friendlyError(error: AuthError): FormError {
  const code = error.code ?? ''
  const message = error.message.toLowerCase()
  if (code === 'user_already_exists' || message.includes('already registered')) {
    return { text: 'That email already has an account.', switchTo: 'sign-in' }
  }
  if (code === 'invalid_credentials' || message.includes('invalid login')) {
    return { text: 'That email and password don’t match. Check them and try again.' }
  }
  if (code === 'email_not_confirmed' || message.includes('not confirmed')) {
    return { text: 'Confirm your email first: check your inbox for the link we sent.' }
  }
  if (error.status === 429 || code.includes('rate_limit') || message.includes('rate limit')) {
    return { text: 'Too many tries. Wait a minute and try again.' }
  }
  if (code === 'weak_password') return { text: 'That password is too easy to guess. Try a longer one, with numbers or symbols.' }
  // Supabase answered, but with a server error (a failed email, say): not the person's connection
  if ((error.status ?? 0) >= 500) return { text: 'Something went wrong on our end. Try again in a bit.' }
  if (error.name === 'AuthRetryableFetchError' || message.includes('failed to fetch') || message.includes('network')) {
    return { text: 'Can’t reach the server. Check your connection and try again.' }
  }
  return { text: error.message }
}

// One input with its message under it.
function AuthField({ id, error, hint, trailing, ...input }: {
  id: FieldName
  error?: string
  hint?: string
  trailing?: ReactNode // sits at the right end of the input (the show / hide button)
} & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <div className='relative'>
        <input
          id={`auth-${id}`}
          aria-label={input.placeholder}
          aria-invalid={!!error}
          aria-describedby={error ? `auth-${id}-error` : undefined}
          {...input}
          className={`w-full border-b bg-transparent pb-1.5 text-sm font-outfit text-black dark:text-gray-200 placeholder:text-gray-300 dark:placeholder:text-gray-600 outline-none transition-colors ${trailing ? 'pr-8' : ''} ${error ? 'border-red-400' : 'border-gray-200 dark:border-gray-800 focus:border-black dark:focus:border-gray-200'}`}
        />
        {trailing}
      </div>
      {error ? (
        <p id={`auth-${id}-error`} role='alert' className='mt-1 text-xs font-outfit text-red-500'>{error}</p>
      ) : hint ? (
        <p className='mt-1 text-xs font-outfit text-gray-400 dark:text-gray-500'>{hint}</p>
      ) : null}
    </div>
  )
}

export default function SignUpPrompt({ reason, onClose, onSignedIn }: {
  reason: SignUpReason
  onClose: () => void
  onSignedIn: () => void // signed in (or signed up with no email confirmation needed)
}) {
  const [mode, setMode] = useState<Mode>(reason === 'login' ? 'sign-in' : 'sign-up')
  const [fields, setFields] = useState<Fields>({ name: '', email: '', password: '', confirm: '' })
  const [heardFrom, setHeardFrom] = useState('') // optional, so it's never checked
  const [touched, setTouched] = useState<Set<FieldName>>(new Set())
  const [submitted, setSubmitted] = useState(false)
  const [showPasswords, setShowPasswords] = useState(false)
  const [busy, setBusy] = useState(false)
  const [formError, setFormError] = useState<FormError | null>(null)
  const [sentTo, setSentTo] = useState<string | null>(null) // email confirmation is on: they finish from their inbox
  const supabase = getBrowserSupabase()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const errors = validate(mode, fields)
  // a field's message shows once they've typed in it and left it, or after they've tried to submit
  const shown = (name: FieldName) => (submitted || touched.has(name) ? errors[name] : undefined)
  const set = (name: FieldName) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setFields(f => ({ ...f, [name]: e.target.value }))
    setFormError(null)
  }
  // leaving an empty field isn't a mistake yet (switching between sign in and sign up does it too)
  const leave = (name: FieldName) => () => { if (fields[name]) setTouched(t => new Set(t).add(name)) }

  // Switching keeps the name and email, and starts the rest clean.
  const switchMode = (next: Mode) => {
    setMode(next)
    setFields(f => ({ ...f, password: '', confirm: '' }))
    setTouched(new Set())
    setSubmitted(false)
    setFormError(null)
    setSentTo(null)
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!supabase || busy) return
    setSubmitted(true)
    setFormError(null)
    const first = FIELD_ORDER.find(name => errors[name])
    if (first) {
      document.getElementById(`auth-${first}`)?.focus()
      return
    }
    setBusy(true)
    const email = fields.email.trim().toLowerCase()
    try {
      if (mode === 'forgot') {
        // answers the same whether or not the email has an account
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` })
        if (error) setFormError(friendlyError(error))
        else setSentTo(email)
      } else if (mode === 'sign-up') {
        // the name is kept with the account (user_metadata) and shown in the sidebar
        // with it, if there is one: the link they came through, and how they say they heard about us
        const source = sourceFromCookie()
        const { data, error } = await supabase.auth.signUp({
          email,
          password: fields.password,
          options: { data: { name: fields.name.trim(), ...(source && { source }), ...(heardFrom && { heard_from: heardFrom }) } },
        })
        if (error) setFormError(friendlyError(error))
        else if (data.session) onSignedIn()
        // with email confirmation on, an email that's already taken comes back with no identities
        else if (data.user && data.user.identities?.length === 0) setFormError({ text: 'That email already has an account.', switchTo: 'sign-in' })
        else setSentTo(email)
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password: fields.password })
        if (error) setFormError(friendlyError(error))
        else onSignedIn()
      }
    } catch {
      setFormError({ text: 'Something went wrong on our side. Try again in a moment.' })
    }
    setBusy(false)
  }

  const eye = (
    <button
      type='button'
      onClick={() => setShowPasswords(show => !show)}
      aria-label={showPasswords ? 'Hide passwords' : 'Show passwords'}
      title={showPasswords ? 'Hide passwords' : 'Show passwords'}
      className='absolute right-0 top-0 flex h-6 w-6 items-center justify-center text-gray-400 dark:text-gray-500 transition-colors hover:text-black dark:hover:text-gray-200 cursor-pointer'
    >
      <i className={`bx ${showPasswords ? 'bx-hide' : 'bx-show'} text-lg`}></i>
    </button>
  )
  const passwordType = showPasswords ? 'text' : 'password'

  return (
    <div className='fixed inset-0 z-[60] flex items-center justify-center bg-black/30 backdrop-blur-[2px]' onMouseDown={onClose}>
      <div
        className='w-[360px] rounded-xl bg-white dark:bg-gray-900 p-6 shadow-xl'
        onMouseDown={(e) => e.stopPropagation()}
        role='dialog'
        aria-modal='true'
        aria-labelledby='sign-up-title'
      >
        <div className='flex items-start justify-between gap-4'>
          <div>
            <p id='sign-up-title' className='text-lg font-outfit text-black dark:text-gray-200'>
              {sentTo ? 'Check your email' : mode === 'sign-up' ? COPY[reason].title : mode === 'forgot' ? 'Reset your password' : 'Welcome back'}
            </p>
            <p className='mt-1 text-sm font-light font-outfit leading-relaxed text-gray-500 dark:text-gray-400'>
              {sentTo && mode === 'forgot'
                ? `If ${sentTo} has an account, a link to set a new password is on its way. Open it in this browser.`
                : sentTo
                ? `We sent a link to ${sentTo}. Open it to confirm your account, then come back and sign in here.`
                : mode === 'sign-up' ? COPY[reason].note : mode === 'forgot' ? 'Enter your email and we’ll send you a link to set a new one.' : 'Sign in to keep going and save your system.'}
            </p>
          </div>
          <button
            type='button'
            title='Close'
            aria-label='Close'
            onClick={onClose}
            className='flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-gray-400 dark:text-gray-500 transition-colors hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-black dark:hover:text-gray-200 cursor-pointer'
          >
            <i className='bx bx-x text-base'></i>
          </button>
        </div>

        {!supabase ? (
          <p className='mt-5 text-sm font-light font-outfit text-gray-500 dark:text-gray-400'>Accounts aren&apos;t set up yet.</p>
        ) : sentTo ? (
          <button
            type='button'
            onClick={() => switchMode('sign-in')}
            className='mt-5 w-full rounded-full bg-black dark:bg-gray-200 dark:text-black py-2 text-sm font-outfit text-white transition-colors hover:bg-gray-800 dark:hover:bg-white cursor-pointer'
          >
            {mode === 'forgot' ? 'Back to sign in' : 'Go to sign in'}
          </button>
        ) : (
          <form onSubmit={submit} noValidate className='mt-5 flex flex-col gap-4'>
            {mode === 'sign-up' && (
              <AuthField
                id='name' type='text' autoFocus maxLength={60} autoComplete='name' placeholder='Name'
                value={fields.name} onChange={set('name')} onBlur={leave('name')} error={shown('name')}
              />
            )}
            <AuthField
              id='email' type='email' autoFocus={mode !== 'sign-up'} autoComplete='email' placeholder='Email'
              value={fields.email} onChange={set('email')} onBlur={leave('email')} error={shown('email')}
            />
            {mode !== 'forgot' && <AuthField
              id='password' type={passwordType} autoComplete={mode === 'sign-up' ? 'new-password' : 'current-password'} placeholder='Password'
              value={fields.password} onChange={set('password')} onBlur={leave('password')} error={shown('password')}
              hint={mode === 'sign-up' ? `At least ${MIN_PASSWORD} characters` : undefined} trailing={eye}
            />}
            {mode === 'sign-in' && (
              <button
                type='button'
                onClick={() => switchMode('forgot')}
                className='-mt-2 self-end text-xs font-outfit text-gray-500 dark:text-gray-400 transition-colors hover:text-black dark:hover:text-gray-200 cursor-pointer'
              >
                Forgot password?
              </button>
            )}
            {mode === 'sign-up' && (
              <AuthField
                id='confirm' type={passwordType} autoComplete='new-password' placeholder='Confirm password'
                value={fields.confirm} onChange={set('confirm')} onBlur={leave('confirm')} error={shown('confirm')} trailing={eye}
              />
            )}

            {mode === 'sign-up' && (
              <div className='relative'>
                <select
                  aria-label={HEARD_FROM_QUESTION}
                  value={heardFrom}
                  onChange={(e) => setHeardFrom(e.target.value)}
                  className={`w-full cursor-pointer appearance-none border-b border-gray-200 bg-transparent pb-1.5 pr-8 text-sm font-outfit outline-none transition-colors focus:border-black dark:border-gray-800 dark:bg-gray-900 dark:focus:border-gray-200 ${heardFrom ? 'text-black dark:text-gray-200' : 'text-gray-400 dark:text-gray-500'}`}
                >
                  <option value=''>{HEARD_FROM_QUESTION}</option>
                  {HEARD_FROM.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
                </select>
                <i aria-hidden className='bx bx-chevron-down pointer-events-none absolute right-0.5 top-0.5 text-lg text-gray-400 dark:text-gray-500'></i>
              </div>
            )}

            {formError && (
              <p role='alert' className='rounded-lg bg-red-50 dark:bg-red-500/20 px-3 py-2 text-xs font-outfit leading-relaxed text-red-600'>
                {formError.text}
                {formError.switchTo && (
                  <button
                    type='button'
                    onClick={() => switchMode(formError.switchTo!)}
                    className='ml-1 underline underline-offset-2 hover:text-red-800 dark:hover:text-red-300 cursor-pointer'
                  >
                    {formError.switchTo === 'sign-in' ? 'Sign in instead' : 'Sign up instead'}
                  </button>
                )}
              </p>
            )}

            <button
              type='submit'
              disabled={busy}
              className='rounded-full bg-black dark:bg-gray-200 dark:text-black py-2 text-sm font-outfit text-white transition-colors hover:bg-gray-800 dark:hover:bg-white cursor-pointer disabled:cursor-wait disabled:opacity-60'
            >
              {busy ? 'One moment...' : mode === 'sign-up' ? 'Sign up' : mode === 'forgot' ? 'Send reset link' : 'Sign in'}
            </button>
            {mode === 'sign-up' && (
              <p className='-mt-1 text-center text-xs font-light font-outfit leading-relaxed text-gray-500 dark:text-gray-400'>
                By signing up you agree to the{' '}
                <a href='/terms' target='_blank' rel='noopener' className='underline underline-offset-2 hover:text-black dark:hover:text-gray-200'>Terms of Service</a>
                {' '}and{' '}
                <a href='/privacy' target='_blank' rel='noopener' className='underline underline-offset-2 hover:text-black dark:hover:text-gray-200'>Privacy Policy</a>.
              </p>
            )}
            <button
              type='button'
              onClick={() => switchMode(mode === 'sign-in' ? 'sign-up' : 'sign-in')}
              className='self-center text-xs font-outfit text-gray-500 dark:text-gray-400 transition-colors hover:text-black dark:hover:text-gray-200 cursor-pointer'
            >
              {mode === 'sign-up' ? 'Already have an account? Sign in' : mode === 'forgot' ? 'Back to sign in' : 'New here? Sign up'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
