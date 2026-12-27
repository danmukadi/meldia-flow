'use client'

import { useState } from 'react'
import { HEARD_FROM, HEARD_FROM_QUESTION } from '@/lib/heardFrom'
import { emailMeTheLink } from '@/server/desktopLink'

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
        <p className='mt-2 break-words font-sans text-base leading-relaxed text-[#2A2205]/75'>
          Check the inbox for {state.to}, and your spam folder. Open it on your computer.
        </p>
        <button type='button' onClick={() => setState({ step: 'idle' })} className='mt-3 cursor-pointer py-2 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2A2205]'>
          Use a different email
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={submit} noValidate className='mt-10 w-full max-w-sm text-left'>
      <label htmlFor='email-link' className='block'>
        Your email
      </label>
      {/* for bots: off-screen, skipped by the keyboard and screen readers */}
      <input type='text' name='website' tabIndex={-1} autoComplete='off' aria-hidden='true' className='absolute -left-[9999px] h-0 w-0 opacity-0' />
      <div className='mt-2 flex flex-col gap-2'>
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
          className='w-full rounded-none border border-[#2A2205]/40 bg-white px-4 py-3.5 text-base outline-none placeholder:text-[#2A2205]/50 focus:border-[#2A2205] focus:ring-1 focus:ring-[#2A2205] aria-invalid:border-[#A32A12]'
        />
        <label htmlFor='email-link-heard' className='mt-3'>{HEARD_FROM_QUESTION}</label>
        <div className='relative'>
          <select
            id='email-link-heard'
            value={heardFrom}
            onChange={(e) => setHeardFrom(e.target.value)}
            className='w-full cursor-pointer appearance-none rounded-none border border-[#2A2205]/40 bg-white py-3.5 pl-4 pr-10 text-base text-[#2A2205] outline-none focus:border-[#2A2205] focus:ring-1 focus:ring-[#2A2205]'
          >
            <option value=''>Pick one</option>
            {HEARD_FROM.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
          <i aria-hidden className='bx bx-chevron-down pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xl'></i>
        </div>
        <button
          type='submit'
          disabled={state.step === 'sending'}
          className='mt-3 cursor-pointer border border-[#2A2205] bg-[#2A2205] px-6 py-3.5 text-base text-white transition-[transform,opacity] duration-150 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2A2205] disabled:cursor-wait disabled:opacity-60'
        >
          {state.step === 'sending' ? 'Sending…' : 'Email me the link'}
        </button>
      </div>
      {state.error && <p id='email-link-error' role='alert' className='mt-3 font-sans text-sm text-[#A32A12]'>{state.error}</p>}
    </form>
  )
}
