'use client'

import { useState } from 'react'
import { emailMeTheLink } from '@/server/desktopLink'
import HeardFrom from './HeardFrom'

// On the phone and tablet screen (DesktopOnly.tsx): type an email and get a link to open on a computer.
// The hidden "website" field is for bots; people never see it (see src/server/desktopLink.ts).

type State = { step: 'idle' | 'sending' | 'sent'; error?: string; to?: string }

export default function EmailLinkForm() {
  const [email, setEmail] = useState('')
  const [heardFrom, setHeardFrom] = useState('')
  const [state, setState] = useState<State>({ step: 'idle' })

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (state.step === 'sending') return
    const trap = String(new FormData(event.currentTarget).get('website') ?? '')
    setState({ step: 'sending' })
    try {
      const result = await emailMeTheLink(email, trap, heardFrom)
      setState(result.ok ? { step: 'sent', to: email.trim() } : { step: 'idle', error: result.error })
    } catch {
      setState({ step: 'idle', error: 'Couldn’t reach the server. Check your connection and try again.' })
    }
  }

  if (state.step === 'sent') {
    return (
      <div className='mt-10 w-full max-w-sm' role='status'>
        <p className='font-sans text-xl font-medium'>Link sent.</p>
        <p className='mt-2 break-words font-sans text-base leading-relaxed text-[#08213D]/75'>
          Check the inbox for {state.to}, and your spam folder. Open it on your computer.
        </p>
        <button type='button' onClick={() => setState({ step: 'idle' })} className='mt-3 cursor-pointer py-2 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#08213D]'>
          Use a different email
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={submit} noValidate className='mt-10 w-full max-w-sm text-left'>
      <label htmlFor='email-link' className='block text-xs font-jetbrains-mono font-extralight text-[#08213D]/75'>
        Your email
      </label>
      {/* for bots: off-screen, skipped by the keyboard and screen readers */}
      <input type='text' name='website' tabIndex={-1} autoComplete='off' aria-hidden='true' className='absolute -left-[9999px] h-0 w-0 opacity-0' />
      <div className='mt-1.5 flex flex-col gap-7'>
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
          className='w-full rounded-none border-b border-[#08213D]/30 bg-transparent pb-2 font-outfit text-lg text-[#08213D] outline-none transition-colors placeholder:text-[#08213D]/40 focus:border-[#08213D] aria-invalid:border-[#A32A12]'
        />
        <HeardFrom look='blue' value={heardFrom} onChange={setHeardFrom} />
        <button
          type='submit'
          disabled={state.step === 'sending'}
          className='cursor-pointer rounded-full bg-[#08213D] px-6 py-3 font-outfit text-base text-white transition-[transform,opacity] duration-150 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#08213D] disabled:cursor-wait disabled:opacity-60'
        >
          {state.step === 'sending' ? 'Sending…' : 'Email me the link'}
        </button>
      </div>
      {state.error && <p id='email-link-error' role='alert' className='mt-3 font-sans text-sm text-[#A32A12]'>{state.error}</p>}
    </form>
  )
}
