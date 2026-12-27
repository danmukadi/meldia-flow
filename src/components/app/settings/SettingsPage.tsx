'use client'

import { useEffect, useState, type ReactNode } from 'react'
import Link from 'next/link'
import { MIN_PASSWORD } from '../auth/SignUpPrompt'
import Sterling from '../Sterling'
import ConfirmDialog from '../auth/ConfirmDialog'
import { PRICING, STRIPE_PORTAL_URL, YEARLY_SAVINGS_PERCENT, type BillingPlan } from '@/lib/pricing'
import pkg from '../../../../package.json'

// The Settings page (a full page, not part of the sidebar). It only shows things and
// reports what was typed: what happens next is up to `actions` (SettingsScreen.tsx
// makes them real; the design page /app/test-settings makes them pretend).

export type SettingsView = 'free' | 'member' | 'guest'

export interface SettingsData {
  view: SettingsView
  name: string
  email: string
  runsUsed: number | null // null while it loads
  runLimit: number
  systemsUsed: number | null
  systemLimit: number
  contactEmail?: string
  notice?: string // what happened at checkout, on coming back
}

// The ones that can fail return what to tell the user (or null when it worked).
export interface SettingsActions {
  saveName: (name: string) => Promise<string | null>
  changePassword: (current: string, next: string) => Promise<string | null>
  download: () => Promise<boolean>
  deleteAll: () => Promise<boolean>
  onLogOut: () => void
  onLogIn: () => void
  onSignUp: () => void
  subscribe: (plan: BillingPlan) => Promise<string | null> // to checkout, or why not
}

const APP_VERSION = pkg.version

const SECTIONS = [
  { id: 'plan', label: 'Plan' },
  { id: 'account', label: 'Account' },
  { id: 'data', label: 'Your data' },
  { id: 'about', label: 'Privacy' },
]

const quiet = 'text-gray-500 dark:text-gray-400'
const fieldClass = 'w-full border-b border-gray-200 dark:border-gray-800 bg-transparent pb-1.5 text-base font-outfit text-black dark:text-gray-200 outline-none transition-colors focus:border-black dark:focus:border-gray-200'
const pill = 'rounded-full px-4 py-2 text-sm font-outfit transition-colors cursor-pointer disabled:cursor-default disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black dark:focus-visible:outline-gray-200'
const buttonClass = `${pill} bg-gray-100 text-gray-700 enabled:hover:bg-black enabled:hover:text-white dark:bg-gray-800 dark:text-gray-300 dark:enabled:hover:bg-gray-200 dark:enabled:hover:text-black`
const mainButton = `${pill} bg-black text-white enabled:hover:bg-gray-800 dark:bg-gray-200 dark:text-black dark:enabled:hover:bg-white`

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className='scroll-mt-10'>
      <h2 className='text-2xl font-outfit leading-tight'>{title}</h2>
      <div className='mt-4 divide-y divide-gray-200 border-y border-gray-200 dark:divide-gray-800 dark:border-gray-800'>{children}</div>
    </section>
  )
}

// A line in a section: what it is on the left, what you do on the right.
function Row({ title, note, children }: { title: string; note?: ReactNode; children?: ReactNode }) {
  return (
    <div className='flex min-h-20 items-center justify-between gap-8 py-4'>
      <div className='min-w-0'>
        <p className='text-base font-outfit'>{title}</p>
        {note && <p className={`mt-0.5 max-w-[60ch] text-pretty text-sm font-light font-outfit leading-relaxed ${quiet}`}>{note}</p>}
      </div>
      {children && <div className='shrink-0'>{children}</div>}
    </div>
  )
}

const SQUARES = 20

// How much is used, in the same gold squares as a system's health. `of` null = unlimited: all of them.
function Meter({ label, used, of }: { label: string; used: number | null; of: number | null }) {
  const filled = of === null ? SQUARES : used === null ? 0 : Math.min(SQUARES, Math.round((used / of) * SQUARES))
  return (
    <div>
      <div className='flex items-baseline justify-between gap-4'>
        <p className='text-sm font-outfit'>{label}</p>
        <p className='font-sans-flex text-xl tabular-nums'>{of === null ? 'Unlimited' : used === null ? '…' : `${used} of ${of}`}</p>
      </div>
      <div className='mt-2.5 grid gap-[3px]' style={{ gridTemplateColumns: `repeat(${SQUARES}, minmax(0, 1fr))` }} aria-hidden>
        {Array.from({ length: SQUARES }, (_, i) => (
          <span key={i} className={`aspect-square ${i < filled ? 'bg-mygold' : 'bg-gray-200 dark:bg-gray-800'}`} />
        ))}
      </div>
    </div>
  )
}

// What membership adds and what it costs, on one line
function Upgrade({ subscribe }: { subscribe: SettingsActions['subscribe'] }) {
  const [plan, setPlan] = useState<BillingPlan>('monthly')
  const [status, setStatus] = useState<string>()
  const yearly = plan === 'yearly'
  return (
    <div className='py-6'>
      <div className='flex items-end justify-between gap-8'>
        <div>
          <p className='text-xl font-outfit'>Become a member</p>
          <p className={`mt-1 text-sm font-light font-outfit leading-relaxed ${quiet}`}>Unlimited runs and up to 20 saved systems.</p>
          <div role='group' aria-label='How often to pay' className='mt-4 flex gap-1.5'>
            {(['monthly', 'yearly'] as const).map(id => (
              <button
                key={id}
                type='button'
                aria-pressed={plan === id}
                onClick={() => setPlan(id)}
                className={`cursor-pointer rounded-full px-2.5 py-1 text-xs font-jetbrains-mono transition-colors ${plan === id ? 'bg-black text-white dark:bg-gray-200 dark:text-black' : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'}`}
              >
                {id === 'monthly' ? 'Monthly' : `Yearly, save ${YEARLY_SAVINGS_PERCENT}%`}
              </button>
            ))}
          </div>
        </div>
        <div className='flex shrink-0 items-center gap-6'>
          <p className='flex items-baseline gap-1.5'>
            <span className='font-sans-flex text-4xl font-medium tabular-nums tracking-tight'>${yearly ? PRICING.yearly.price : PRICING.monthly.price}</span>
            <span className={`w-14 text-sm font-light font-outfit ${quiet}`}>{yearly ? 'a year' : 'a month'}</span>
          </p>
          <button
            type='button'
            onClick={async () => {
              setStatus('Opening checkout…')
              setStatus((await subscribe(plan)) ?? 'Opening checkout…')
            }}
            className={`${pill} bg-mygold px-6 py-3 font-medium text-black hover:bg-black hover:text-white dark:hover:bg-gray-200 dark:hover:text-black`}
          >
            Subscribe
          </button>
        </div>
      </div>
      {status && <p role='status' className='mt-4 text-sm font-outfit'>{status}</p>}
    </div>
  )
}

function PasswordField({ id, label, value, onChange, shown, error, onToggle, autoComplete }: {
  id: string
  label: string
  value: string
  onChange: (v: string) => void
  shown: boolean
  error?: string
  onToggle?: () => void
  autoComplete: string
}) {
  return (
    <div>
      <label htmlFor={id} className='mb-1 block text-xs font-jetbrains-mono font-extralight text-gray-500 dark:text-gray-400'>{label}</label>
      <div className='relative'>
        <input
          id={id}
          type={shown ? 'text' : 'password'}
          value={value}
          onChange={e => onChange(e.target.value)}
          autoComplete={autoComplete}
          aria-invalid={!!error}
          className={`${fieldClass} pr-10 ${error ? 'border-red-500!' : ''}`}
        />
        {onToggle && (
          <button type='button' onClick={onToggle} aria-label={shown ? 'Hide passwords' : 'Show passwords'} className='absolute right-0 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-gray-400 dark:text-gray-500 transition-colors hover:text-black dark:hover:text-gray-200 cursor-pointer'>
            <i className={`bx ${shown ? 'bx-hide' : 'bx-show'} text-lg`}></i>
          </button>
        )}
      </div>
      {error && <p role='alert' className='mt-1 text-xs font-outfit text-red-600 dark:text-red-400'>{error}</p>}
    </div>
  )
}

function PlanSection({ data, actions }: { data: SettingsData; actions: SettingsActions }) {
  const member = data.view === 'member'
  return (
    <Section id='plan' title={member ? 'You’re a member' : 'Free account'}>
      {data.notice && <p role='status' className='py-4 text-base font-outfit'>{data.notice}</p>}
      <div className='grid grid-cols-2 gap-12 py-6'>
        <Meter label={member ? 'Runs' : 'Free runs used'} used={data.runsUsed} of={member ? null : data.runLimit} />
        <Meter label='Saved systems' used={data.systemsUsed} of={data.systemLimit} />
      </div>
      {member ? (
        <Row title='Subscription' note='Change your card or cancel on Stripe, which emails you a code to sign in.'>
          <a
            href={`${STRIPE_PORTAL_URL}?prefilled_email=${encodeURIComponent(data.email)}`}
            target='_blank'
            rel='noopener noreferrer'
            className={`inline-block ${pill} bg-gray-100 text-gray-700 hover:bg-black hover:text-white dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-200 dark:hover:text-black`}
          >
            Manage subscription
          </a>
        </Row>
      ) : <Upgrade subscribe={actions.subscribe} />}
    </Section>
  )
}

function AccountSection({ data, actions }: { data: SettingsData; actions: SettingsActions }) {
  const [name, setName] = useState(data.name)
  const [savedName, setSavedName] = useState(data.name)
  const [nameState, setNameState] = useState<{ busy: boolean; error?: string; done?: boolean }>({ busy: false })

  const saveName = async () => {
    const clean = name.trim()
    if (!clean) return setNameState({ busy: false, error: 'Tell us what to call you.' })
    setNameState({ busy: true })
    const error = await actions.saveName(clean)
    if (error) return setNameState({ busy: false, error })
    setName(clean)
    setSavedName(clean)
    setNameState({ busy: false, done: true })
  }

  const [changing, setChanging] = useState(false)
  const [shown, setShown] = useState(false)
  const [pw, setPw] = useState({ current: '', next: '', confirm: '' })
  const [pwErrors, setPwErrors] = useState<Partial<typeof pw>>({})
  const [pwForm, setPwForm] = useState<{ busy: boolean; error?: string }>({ busy: false })
  const [pwDone, setPwDone] = useState(false)

  const closePassword = () => {
    setChanging(false)
    setShown(false)
    setPw({ current: '', next: '', confirm: '' })
    setPwErrors({})
    setPwForm({ busy: false })
  }
  const submitPassword = async () => {
    const errors: Partial<typeof pw> = {}
    if (!pw.current) errors.current = 'Enter your current password.'
    if (!pw.next) errors.next = 'Choose a new password.'
    else if (pw.next.length < MIN_PASSWORD) errors.next = `Use at least ${MIN_PASSWORD} characters.`
    else if (pw.next === pw.current) errors.next = 'Choose one that’s different from your current password.'
    if (!pw.confirm) errors.confirm = 'Type the new password again.'
    else if (pw.confirm !== pw.next) errors.confirm = 'The passwords don’t match.'
    setPwErrors(errors)
    if (Object.keys(errors).length > 0) return
    setPwForm({ busy: true })
    const error = await actions.changePassword(pw.current, pw.next)
    if (error) return setPwForm({ busy: false, error })
    closePassword()
    setPwDone(true)
  }
  const setField = (key: keyof typeof pw) => (v: string) => {
    setPw(p => ({ ...p, [key]: v }))
    setPwErrors(e => ({ ...e, [key]: undefined }))
    setPwForm({ busy: false })
  }

  const nameChanged = name.trim() !== savedName
  return (
    <Section id='account' title='Account'>
      <>
        <Row title='Name'>
          <div>
            <div className='flex flex-row-reverse items-center gap-4'>
              <input
                value={name}
                onChange={e => { setName(e.target.value); setNameState({ busy: false }) }}
                onKeyDown={e => { if (e.key === 'Enter' && nameChanged) saveName() }}
                maxLength={60}
                aria-label='Name'
                aria-invalid={!!nameState.error}
                className={`${fieldClass} w-56 text-right ${nameState.error ? 'border-red-500!' : ''}`}
              />
              <button
                type='button'
                disabled={!nameChanged || nameState.busy}
                onClick={saveName}
                className={`${mainButton} ${nameChanged ? '' : 'invisible'}`}
              >
                {nameState.busy ? 'Saving...' : 'Save'}
              </button>
            </div>
            {nameState.error && <p role='alert' className='mt-1 text-right text-xs font-outfit text-red-600 dark:text-red-400'>{nameState.error}</p>}
            {nameState.done && !nameChanged && <p role='status' className='mt-1 text-right text-xs font-outfit text-green-600'>Saved.</p>}
          </div>
        </Row>
        <Row title='Email' note='You sign in with this. It can’t be changed yet.'>
          <p className='text-base font-outfit'>{data.email}</p>
        </Row>
        {changing ? (
          <form noValidate onSubmit={e => { e.preventDefault(); submitPassword() }} className='py-5'>
            <p className='text-base font-outfit'>Change password</p>
            <div className='mt-4 grid max-w-sm gap-5'>
              <PasswordField id='current-password' label='Current password' value={pw.current} onChange={setField('current')} shown={shown} error={pwErrors.current} onToggle={() => setShown(v => !v)} autoComplete='current-password' />
              <PasswordField id='new-password' label='New password' value={pw.next} onChange={setField('next')} shown={shown} error={pwErrors.next} autoComplete='new-password' />
              <PasswordField id='confirm-password' label='Type the new one again' value={pw.confirm} onChange={setField('confirm')} shown={shown} error={pwErrors.confirm} autoComplete='new-password' />
              <p className='-mt-2 text-xs font-light font-outfit text-gray-500 dark:text-gray-400'>At least {MIN_PASSWORD} characters</p>
            </div>
            {pwForm.error && <p role='alert' className='mt-3 text-sm font-outfit text-red-600 dark:text-red-400'>{pwForm.error}</p>}
            <div className='mt-4 flex gap-2'>
              <button type='button' onClick={closePassword} disabled={pwForm.busy} className={buttonClass}>Cancel</button>
              <button type='submit' disabled={pwForm.busy} className={mainButton}>
                {pwForm.busy ? 'Updating...' : 'Update password'}
              </button>
            </div>
          </form>
        ) : (
          <Row title='Password' note={pwDone ? 'Password updated.' : 'Choose a new one any time.'}>
            <button type='button' onClick={() => { setPwDone(false); setChanging(true) }} className={buttonClass}>Change password</button>
          </Row>
        )}
        <Row title='Log out' note='Your systems stay saved in your account.'>
          <button type='button' onClick={actions.onLogOut} className={buttonClass}>Log out</button>
        </Row>
      </>
    </Section>
  )
}

function DataSection({ data, actions }: { data: SettingsData; actions: SettingsActions }) {
  const [downloading, setDownloading] = useState(false)
  const [downloadFailed, setDownloadFailed] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [deleted, setDeleted] = useState(false)

  const download = async () => {
    setDownloading(true)
    setDownloadFailed(false)
    const ok = await actions.download()
    setDownloading(false)
    setDownloadFailed(!ok)
  }
  const none = data.systemsUsed === 0 || deleted

  return (
    <Section id='data' title='Your data'>
      <>
        <Row
          title='Download my systems'
          note={downloadFailed ? 'That didn’t work. Check your connection and try again.' : 'A file with every system you’ve saved, in plain text you can open anywhere.'}
        >
          <button type='button' onClick={download} disabled={downloading || none} className={`${buttonClass} flex items-center gap-2`}>
            <i className='bx bx-download text-base'></i>{downloading ? 'Preparing...' : 'Download'}
          </button>
        </Row>
        <Row title='Delete all my saved systems' note={none ? 'You have no saved systems.' : 'Removes every saved system from your account for good. Your account stays.'}>
          <button type='button' onClick={() => setConfirming(true)} disabled={none} className={`${pill} bg-red-50 text-red-600 enabled:hover:bg-red-600 enabled:hover:text-white dark:bg-red-500/10 dark:text-red-400 dark:enabled:hover:bg-red-600 dark:enabled:hover:text-white`}>
            Delete all
          </button>
        </Row>
        <Row
          title='Delete my account'
          note={data.contactEmail
            ? `Want the account gone too? Email us at ${data.contactEmail} and we’ll remove it and everything in it.`
            : 'Want the account gone too? Tell us with the Feedback link in the app and we’ll remove it and everything in it.'}
        />
      </>

      {confirming && (
        <ConfirmDialog
          title='Delete all your saved systems?'
          confirmLabel='Delete all'
          busyLabel='Deleting...'
          danger
          onCancel={() => setConfirming(false)}
          onConfirm={async () => {
            const ok = await actions.deleteAll()
            if (ok) {
              setDeleted(true)
              setConfirming(false)
            }
            return ok
          }}
        >
          Every system you’ve saved is removed from your account for good, and that can’t be undone. Your account and your plan stay.
        </ConfirmDialog>
      )}
    </Section>
  )
}

function AboutSection() {
  return (
    <Section id='about' title='Your privacy'>
      <Row title='As a guest' note='Your system lives only in the tab you’re using. We don’t keep it, and it’s gone when you close the tab.' />
      <Row title='With an account' note='Your saved systems are stored for you and nobody else can open them. We never sell your data.' />
      <Row title='When you send feedback' note='We keep your answer and the kind of result you got, never your numbers.' />
    </Section>
  )
}

function GuestSection({ actions }: { actions: SettingsActions }) {
  return (
    <Section id='account' title='You’re a guest'>
      <Row title='Sign up to keep your system' note='A free account keeps one system and gets two runs. Members get unlimited runs and up to 20 saved systems.'>
        <div className='flex gap-2'>
          <button type='button' onClick={actions.onLogIn} className={buttonClass}>Log in</button>
          <button type='button' onClick={actions.onSignUp} className={mainButton}>Sign up free</button>
        </div>
      </Row>
    </Section>
  )
}

// The section being read: the last one whose title has reached the top part of the screen (the last of all at the
// very bottom, since it may be too short to get there).
function useCurrentSection(ids: string) {
  const [current, setCurrent] = useState(ids.split(' ')[0])
  useEffect(() => {
    const look = () => {
      const all = ids.split(' ')
      const atEnd = window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
      const reached = all.filter(id => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < window.innerHeight * 0.3)
      setCurrent(atEnd ? all[all.length - 1] : reached[reached.length - 1] ?? all[0])
    }
    window.addEventListener('scroll', look, { passive: true })
    return () => window.removeEventListener('scroll', look)
  }, [ids])
  return current
}

export default function SettingsPage({ data, actions }: { data: SettingsData; actions: SettingsActions }) {
  const guest = data.view === 'guest'
  const nav = guest ? [{ id: 'account', label: 'Account' }, { id: 'about', label: 'Privacy' }] : SECTIONS
  const current = useCurrentSection(nav.map(s => s.id).join(' '))
  return (
    <div className='min-h-screen bg-white text-black dark:bg-gray-900 dark:text-gray-200'>
      <header className='flex items-center justify-between px-10 py-5'>
        <Link href='/app' className={`flex items-center gap-2 text-sm font-outfit transition-colors hover:text-black dark:hover:text-gray-200 ${quiet}`}>
          <i className='bx bx-arrow-back text-lg'></i>
          Back to your FlowMap
        </Link>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src='/logo/meldia-flow-logo.svg' alt='Meldia Flow' className='h-10 w-auto' />
      </header>

      <div className='mx-auto max-w-5xl px-10 pb-24 pt-8'>
        <h1 className='text-4xl font-outfit'>Settings</h1>
        <div className='mt-12 grid grid-cols-[9rem_1fr] gap-16'>
          <nav aria-label='Settings' className='sticky top-10 self-start'>
            <ul className='flex flex-col gap-3'>
              {nav.map(s => (
                <li key={s.id}>
                  <a href={`#${s.id}`} aria-current={current === s.id ? 'true' : undefined} className={`flex items-center gap-2.5 text-sm font-outfit transition-colors ${current === s.id ? '' : `hover:text-black dark:hover:text-gray-200 ${quiet}`}`}>
                    <span className={`h-2 w-2 transition-colors ${current === s.id ? 'bg-mygold' : 'bg-gray-200 dark:bg-gray-800'}`} />
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
            {/* he keeps you company as you scroll, and flips in for members */}
            <div className='mt-12'><Sterling size={88} watchful arrive={data.view === 'member' ? 'flip' : 'hop'} /></div>
          </nav>

          <div className='flex flex-col gap-16'>
            {guest
              ? <><GuestSection actions={actions} /><AboutSection /></>
              : <><PlanSection data={data} actions={actions} /><AccountSection data={data} actions={actions} /><DataSection data={data} actions={actions} /><AboutSection /></>}
            <p className={`-mt-8 text-xs font-jetbrains-mono font-extralight ${quiet}`}>{data.contactEmail ? `Questions? ${data.contactEmail} · ` : ''}Meldia Flow v{APP_VERSION}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
