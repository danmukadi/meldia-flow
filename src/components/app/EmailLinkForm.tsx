'use client'

import { useState } from 'react'
import { emailMeTheLink } from '@/server/desktopLink'

// On the phone and tablet screen (DesktopOnly.tsx): type an email and get a link to open on a computer.
// The hidden "website" field is for bots; people never see it (see src/server/desktopLink.ts).

type State = { step: 'idle' | 'sending' | 'sent'; error?: string; to?: string }

export default function EmailLinkForm() {
  const [email, setEmail] = useState('')
  const [state, setState] = useState<State>({ step: 'idle' })

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (state.step === 'sending') return
    const trap = String(new FormData(event.currentTarget).get('website') ?? '')
    setState({ step: 'sending' })
    try {
      const result = await emailMeTheLink(email, trap)
      setState(result.ok ? { step: 'sent', to: email.trim() } : { step: 'idle', error: result.error })
    } catch {
      setState({ step: 'idle', error: 'Couldn’t reach the server. Check your connection and try again.' })
    }
  }

  if (state.step === 'sent') {
    return (
      <div className='mt-10 w-full max-w-sm' role='status'>
        <p className='text-lg font-outfit text-black dark:text-gray-200'>Link sent.</p>
        <p className='mt-1 text-sm font-light font-outfit leading-relaxed text-gray-500 dark:text-gray-400'>
          Check the inbox for {state.to}, and your spam folder. Open it on your laptop or desktop.
        </p>
        <button type='button' onClick={() => setState({ step: 'idle' })} className='mt-3 text-sm font-light font-outfit text-gray-500 underline underline-offset-4 transition-colors hover:text-black dark:text-gray-400 dark:hover:text-gray-200 cursor-pointer'>
          Use a different email
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={submit} noValidate className='mt-10 w-full max-w-sm text-left'>
      <label htmlFor='email-link' className='block text-center text-sm font-outfit text-gray-700 dark:text-gray-300'>
        Not at your computer? We’ll email you the link.
      </label>
      {/* for bots: off-screen, skipped by the keyboard and screen readers */}
      <input type='text' name='website' tabIndex={-1} autoComplete='off' aria-hidden='true' className='absolute -left-[9999px] h-0 w-0 opacity-0' />
      <div className='mt-3 flex flex-col gap-3'>
        <input
          id='email-link'
          type='email'
          name='email'
          autoComplete='email'
          inputMode='email'
          spellCheck={false}
          autoCapitalize='none'
          placeholder='name@example.com…'
          value={email}
          onChange={(e) => { setEmail(e.target.value); if (state.error) setState({ step: 'idle' }) }}
          aria-invalid={!!state.error}
          aria-describedby={state.error ? 'email-link-error' : undefined}
          className='w-full rounded-full border border-gray-300 bg-white px-5 py-3 text-base font-outfit text-black outline-none transition-colors placeholder:text-gray-400 focus:border-black dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:placeholder:text-gray-600 dark:focus:border-gray-200'
        />
        <button
          type='submit'
          disabled={state.step === 'sending'}
          className='rounded-full bg-mygold px-6 py-3 text-base font-outfit font-medium text-black transition-[transform,opacity] duration-150 active:scale-[0.97] disabled:cursor-wait disabled:opacity-60 cursor-pointer'
        >
          {state.step === 'sending' ? 'Sending…' : 'Email me the link'}
        </button>
      </div>
      {state.error && <p id='email-link-error' role='alert' className='mt-3 text-center text-sm font-outfit text-red-500'>{state.error}</p>}
    </form>
  )
}
