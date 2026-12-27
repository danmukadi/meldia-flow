'use client'

import { useState, type ReactNode } from 'react'
import { FIX_TAGS, GENERAL_TAGS, VERDICT_TAGS } from '@/lib/flow/feedback'
import Sterling from '../Sterling'
import type { PromptData } from './sendFeedback'

// The prompts that ask for feedback (docs/feedback.md has the plan). They only
// look after themselves: what to do with an answer is up to `onSend`, which says
// whether it got through. Designs: /app/test-feedback.
//   VerdictPrompt  - after the first run, at the bottom of Results
//   FixPrompt      - at the bottom of a fix's page
//   WishPrompt     - after the second run
//   FeedbackLink   - always there, in the sidebar footer
// A one-tap answer is sent the moment it's tapped, so it isn't lost if they don't
// go on to the details.

export type OnSend = (data: PromptData) => Promise<boolean>

const PRIVACY_NOTE = 'We keep your answer and the kind of result you got, not your numbers.'

function Chips({ options, picked, onToggle }: { options: string[]; picked: string[]; onToggle: (o: string) => void }) {
  return (
    <div className='flex flex-wrap gap-2'>
      {options.map(option => {
        const on = picked.includes(option)
        return (
          <button
            key={option}
            type='button'
            onClick={() => onToggle(option)}
            className={`rounded-full border-[0.5px] px-3 py-1.5 text-xs font-outfit transition-colors cursor-pointer ${on ? 'border-black dark:border-gray-200 bg-black dark:bg-gray-200 dark:text-black text-white' : 'border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-300 hover:border-gray-400 hover:text-black dark:hover:text-gray-200'}`}
          >
            {option}
          </button>
        )
      })}
    </div>
  )
}

function TextBox({ value, onChange, placeholder, rows = 3 }: { value: string; onChange: (v: string) => void; placeholder: string; rows?: number }) {
  return (
    <textarea
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      maxLength={600}
      className='w-full resize-none rounded-lg border-[0.5px] border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-sm font-outfit font-light leading-relaxed text-black dark:text-gray-200 outline-none transition-colors placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:border-black dark:focus:border-gray-200'
    />
  )
}

function SendRow({ onSend, busy, error, note }: { onSend: () => void; busy: boolean; error: boolean; note?: string }) {
  return (
    <div className='mt-3'>
      {error && <p role='alert' className='mb-2 text-xs font-outfit text-red-600'>Couldn’t send that. Check your connection and try again.</p>}
      <div className='flex items-center justify-between gap-3'>
        <p className='text-xs font-light font-outfit leading-snug text-gray-400 dark:text-gray-500'>{note}</p>
        <button
          type='button'
          onClick={onSend}
          disabled={busy}
          className='shrink-0 rounded-full bg-black dark:bg-gray-200 dark:text-black px-4 py-1.5 text-sm font-outfit text-white transition-colors hover:bg-gray-800 dark:hover:bg-white cursor-pointer disabled:cursor-wait disabled:opacity-60'
        >
          {busy ? 'Sending...' : 'Send'}
        </button>
      </div>
    </div>
  )
}

// Sends a written answer: busy while it goes, an error if it doesn't get there.
function useSubmit(onSend: OnSend, onSent: () => void) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)
  const submit = async (data: PromptData) => {
    setBusy(true)
    setError(false)
    const ok = await onSend(data)
    setBusy(false)
    if (ok) onSent()
    else setError(true)
  }
  return { busy, error, submit }
}

function Thanks({ line }: { line: string }) {
  return (
    <div className='flex items-center gap-3'>
      <span className='flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-green-100 dark:bg-green-500/20 text-green-600'>
        <i className='bx bx-check text-base'></i>
      </span>
      <p className='text-sm font-outfit text-gray-600 dark:text-gray-300'>{line}</p>
    </div>
  )
}

const toggle = (list: string[], item: string) => (list.includes(item) ? list.filter(x => x !== item) : [...list, item])

// --- After the first run: did the result match their real month? ---

export function VerdictPrompt({ onSend }: { onSend: OnSend }) {
  const [answer, setAnswer] = useState<'spot' | 'close' | 'no' | null>(null)
  const [tags, setTags] = useState<string[]>([])
  const [text, setText] = useState('')
  const [sent, setSent] = useState(false)
  const { busy, error, submit } = useSubmit(onSend, () => setSent(true))

  const choose = (next: 'spot' | 'close' | 'no') => {
    setAnswer(next)
    onSend({ answer: next }) // sent now, so it counts even if they don't go on
    if (next === 'spot') setSent(true)
  }

  return (
    <div>
      <div className='flex items-center gap-2.5'>
        <Sterling size={28} />
        <p className='text-xl font-outfit leading-tight text-black dark:text-gray-200'>Did we get your month right?</p>
      </div>

      {sent ? (
        <div className='mt-4'>
          <Thanks line={answer === 'spot' ? 'Glad it landed. Thanks!' : 'Thanks, that really helps us.'} />
        </div>
      ) : !answer || answer === 'spot' ? (
        <>
          <div className='mt-4 grid grid-cols-3 gap-2'>
            {([['spot', 'Spot on'], ['close', 'Close'], ['no', 'Not really']] as const).map(([id, label]) => (
              <button
                key={id}
                type='button'
                onClick={() => choose(id)}
                className='rounded-xl border-[0.5px] border-gray-200 dark:border-gray-800 bg-gray-100 dark:bg-gray-800 py-3 text-sm font-outfit text-gray-700 dark:text-gray-300 transition-all hover:border-gray-200 dark:hover:border-gray-800 hover:bg-white dark:hover:bg-gray-900 hover:text-black dark:hover:text-gray-200 hover:shadow-sm cursor-pointer'
              >
                {label}
              </button>
            ))}
          </div>
          <p className='mt-3 text-xs font-light font-outfit leading-snug text-gray-400 dark:text-gray-500'>{PRIVACY_NOTE}</p>
        </>
      ) : (
        <div className='mt-4'>
          <p className='mb-2 text-sm font-light font-outfit text-gray-500 dark:text-gray-400'>What’s off?</p>
          <Chips
            options={VERDICT_TAGS}
            picked={tags}
            onToggle={o => setTags(t => toggle(t, o))}
          />
          <div className='mt-3'>
            <TextBox value={text} onChange={setText} placeholder='Anything else? (optional)' rows={2} />
          </div>
          <SendRow onSend={() => submit({ why: true, answer: answer ?? undefined, tags, text })} busy={busy} error={error} note={PRIVACY_NOTE} />
        </div>
      )}
    </div>
  )
}

// --- On a fix: would they do it? ---

export function FixPrompt({ onSend }: { onSend: OnSend }) {
  const [answer, setAnswer] = useState<'yes' | 'maybe' | 'no' | null>(null)
  const [tags, setTags] = useState<string[]>([])
  const [text, setText] = useState('')
  const [sent, setSent] = useState(false)
  const { busy, error, submit } = useSubmit(onSend, () => setSent(true))

  const choose = (next: 'yes' | 'maybe' | 'no') => {
    setAnswer(next)
    onSend({ answer: next }) // sent now, so it counts even if they don't go on
    if (next !== 'no') setSent(true)
  }

  return (
    <div className='rounded-xl border-[0.5px] border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/60 p-4'>
      <p className='text-lg font-outfit leading-tight text-black dark:text-gray-200'>Would you actually do this?</p>
      <p className='mt-0.5 text-sm font-light font-outfit text-gray-400 dark:text-gray-500'>An honest answer helps most.</p>

      {sent ? (
        <div className='mt-4'>
          <Thanks line={answer === 'no' ? 'Thanks, we’ll learn from that.' : 'Good to know. Thanks!'} />
        </div>
      ) : answer !== 'no' ? (
        <div className='mt-4 grid grid-cols-3 gap-2'>
          {([['yes', 'Yes'], ['maybe', 'Maybe'], ['no', 'No']] as const).map(([id, label]) => (
            <button
              key={id}
              type='button'
              onClick={() => choose(id)}
              className='rounded-xl border-[0.5px] border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 py-2.5 text-sm font-outfit text-gray-700 dark:text-gray-300 transition-all hover:text-black dark:hover:text-gray-200 hover:shadow-sm cursor-pointer'
            >
              {label}
            </button>
          ))}
        </div>
      ) : (
        <div className='mt-4'>
          <p className='mb-2 text-sm font-light font-outfit text-gray-500 dark:text-gray-400'>Why not?</p>
          <Chips
            options={FIX_TAGS}
            picked={tags}
            onToggle={o => setTags(t => toggle(t, o))}
          />
          <div className='mt-3'>
            <TextBox value={text} onChange={setText} placeholder='Tell us more (optional)' rows={2} />
          </div>
          <SendRow onSend={() => submit({ why: true, answer: answer ?? undefined, tags, text })} busy={busy} error={error} />
        </div>
      )}
    </div>
  )
}

// --- After the second run: what do they wish it could do? ---

export function WishPrompt({ onSend }: { onSend: OnSend }) {
  const [text, setText] = useState('')
  const [sent, setSent] = useState(false)
  const { busy, error, submit } = useSubmit(onSend, () => setSent(true))

  return (
    <div className='rounded-xl border-[0.5px] border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/60 p-4'>
      <p className='text-xs font-light font-outfit text-gray-400 dark:text-gray-500'>You’ve run it twice</p>
      <p className='mt-0.5 text-lg font-outfit leading-tight text-black dark:text-gray-200'>What would make this more useful?</p>
      <p className='mt-0.5 text-sm font-light font-outfit leading-relaxed text-gray-400 dark:text-gray-500'>Something you wish it could do, or didn’t.</p>

      {sent ? (
        <div className='mt-4'>
          <Thanks line='Thanks! We read every one.' />
        </div>
      ) : (
        <div className='mt-3'>
          <TextBox value={text} onChange={setText} placeholder='I wish it could…' rows={3} />
          <SendRow onSend={() => text.trim() && submit({ text })} busy={busy} error={error} />
        </div>
      )}
    </div>
  )
}

// --- Always there: the sidebar footer link ---

export function FeedbackLink({ onSend }: { onSend: OnSend }) {
  const [open, setOpen] = useState(false)
  const [kind, setKind] = useState<string[]>([])
  const [text, setText] = useState('')
  const [sent, setSent] = useState(false)
  const { busy, error, submit } = useSubmit(onSend, () => setSent(true))

  const close = () => {
    setOpen(false)
    setSent(false)
    setText('')
    setKind([])
  }

  if (!open) {
    return (
      <button
        type='button'
        onClick={() => setOpen(true)}
        className='group flex w-full items-center gap-3 rounded-xl p-3 text-left transition-colors hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer'
      >
        <span className='flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-dashed border-gray-300 dark:border-gray-700 text-gray-500 dark:text-gray-400 transition-colors group-hover:border-black dark:group-hover:border-gray-200 group-hover:text-black dark:group-hover:text-gray-200'>
          <i className='bx bx-message-square-dots text-lg'></i>
        </span>
        <span className='min-w-0'>
          <span className='block text-sm font-outfit text-black dark:text-gray-200'>Feedback</span>
          <span className='block text-xs font-light font-outfit leading-snug text-gray-400 dark:text-gray-500'>The more you tell us, the better this gets.</span>
        </span>
      </button>
    )
  }

  return (
    <div className='rounded-xl border-[0.5px] border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/60 p-4'>
      <div className='flex items-start justify-between'>
        <div>
          <p className='text-lg font-outfit leading-tight text-black dark:text-gray-200'>Tell us anything.</p>
          <p className='mt-0.5 text-sm font-light font-outfit text-gray-400 dark:text-gray-500'>The more you tell us, the better this gets.</p>
        </div>
        <button type='button' onClick={close} aria-label='Close' className='-mr-1 -mt-1 flex h-7 w-7 items-center justify-center rounded-full text-gray-400 dark:text-gray-500 transition-colors hover:bg-white dark:hover:bg-gray-900 hover:text-black dark:hover:text-gray-200 cursor-pointer'>
          <i className='bx bx-x text-lg'></i>
        </button>
      </div>

      {sent ? (
        <div className='mt-4'>
          <Thanks line='Got it. Thank you!' />
        </div>
      ) : (
        <div className='mt-3'>
          <Chips options={GENERAL_TAGS} picked={kind} onToggle={o => setKind(k => (k.includes(o) ? [] : [o]))} />
          <div className='mt-3'>
            <TextBox value={text} onChange={setText} placeholder='What’s on your mind?' rows={3} />
          </div>
          <SendRow onSend={() => text.trim() && submit({ tags: kind, text })} busy={busy} error={error} />
        </div>
      )}
    </div>
  )
}

// A sidebar-width frame for the test page.
export function SidebarFrame({ title, note, children }: { title: string; note: string; children: ReactNode }) {
  const [round, setRound] = useState(0)
  return (
    <div>
      <div className='mb-3 flex items-baseline justify-between'>
        <div>
          <p className='text-lg font-outfit text-black dark:text-gray-200'>{title}</p>
          <p className='text-sm font-light font-outfit text-gray-500 dark:text-gray-400'>{note}</p>
        </div>
        <button type='button' onClick={() => setRound(r => r + 1)} className='text-xs font-jetbrains-mono font-extralight text-gray-400 dark:text-gray-500 underline underline-offset-2 hover:text-black dark:hover:text-gray-200 cursor-pointer'>
          Replay
        </button>
      </div>
      <div key={round} className='w-[22rem] bg-white dark:bg-gray-900 px-6 py-6 shadow-lg'>{children}</div>
    </div>
  )
}
