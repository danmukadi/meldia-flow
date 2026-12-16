'use client'

import { useState, type ReactNode } from 'react'
import Link from 'next/link'
import { MIN_PASSWORD } from '../auth/SignUpPrompt'
import ConfirmDialog from '../auth/ConfirmDialog'
import { MemberCard } from '../auth/PlanChoice'
import { STRIPE_PORTAL_URL, type BillingPlan } from '@/lib/pricing'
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
  { id: 'about', label: 'About' },
]

const fieldClass = 'w-full rounded-lg border-[0.5px] border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-sm font-outfit text-black dark:text-gray-200 outline-none transition-colors focus:border-black dark:focus:border-gray-200'
const buttonClass = 'rounded-full border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-4 py-2 text-sm font-outfit text-gray-700 dark:text-gray-300 transition-colors hover:border-black dark:hover:border-gray-200 hover:text-black dark:hover:text-gray-200 cursor-pointer'

function Section({ id, title, note, children }: { id: string; title: string; note: string; children: ReactNode }) {
  return (
    <section id={id} className='scroll-mt-10'>
      <p className='text-2xl font-outfit leading-tight text-black dark:text-gray-200'>{title}</p>
      <p className='mt-1 text-sm font-light font-outfit text-gray-400 dark:text-gray-500'>{note}</p>
      <div className='mt-4 rounded-2xl border-[0.5px] border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm'>{children}</div>
    </section>
  )
}

// A row inside a card: what it is on the left, what you do on the right.
function Row({ title, note, children }: { title: string; note?: string; children?: ReactNode }) {
  return (
    <div className='flex items-center justify-between gap-6 p-5'>
      <div className='min-w-0'>
        <p className='text-sm font-outfit text-black dark:text-gray-200'>{title}</p>
        {note && <p className='mt-0.5 text-xs font-light font-outfit leading-relaxed text-gray-400 dark:text-gray-500'>{note}</p>}
      </div>
      {children && <div className='shrink-0'>{children}</div>}
    </div>
  )
}

// "1 of 2", with a pip for each: filled ones are used.
function Meter({ label, used, of }: { label: string; used: number | null; of: number }) {
  return (
    <div>
      <div className='flex items-baseline justify-between'>
        <p className='text-sm font-outfit text-gray-500 dark:text-gray-400'>{label}</p>
        <p className='font-sans-flex text-sm tabular-nums text-black dark:text-gray-200'>{used === null ? '...' : `${used} of ${of}`}</p>
      </div>
      <div className='mt-2 flex gap-1'>
        {Array.from({ length: Math.min(of, 20) }, (_, i) => (
          <span key={i} className={`h-1.5 flex-1 rounded-full ${used !== null && i < used ? 'bg-black dark:bg-gray-200 dark:text-black' : 'bg-gray-200 dark:bg-gray-700'}`} />
        ))}
      </div>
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
      <label htmlFor={id} className='mb-1 block text-xs font-light font-outfit text-gray-500 dark:text-gray-400'>{label}</label>
      <div className='relative'>
        <input
          id={id}
          type={shown ? 'text' : 'password'}
          value={value}
          onChange={e => onChange(e.target.value)}
          autoComplete={autoComplete}
          aria-invalid={!!error}
          className={`${fieldClass} pr-10 ${error ? 'border-red-400' : ''}`}
        />
        {onToggle && (
          <button type='button' onClick={onToggle} aria-label={shown ? 'Hide passwords' : 'Show passwords'} className='absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-gray-400 dark:text-gray-500 transition-colors hover:text-black dark:hover:text-gray-200 cursor-pointer'>
            <i className={`bx ${shown ? 'bx-hide' : 'bx-show'} text-lg`}></i>
          </button>
        )}
      </div>
      {error && <p role='alert' className='mt-1 text-xs font-outfit text-red-600'>{error}</p>}
    </div>
  )
}

function PlanSection({ data, actions }: { data: SettingsData; actions: SettingsActions }) {
  const member = data.view === 'member'
  const [notice, setNotice] = useState<string | undefined>(undefined)
  return (
    <Section id='plan' title='Your plan' note={member ? 'Thanks for being a member.' : 'What you have now, and what membership adds.'}>
      {data.notice && <p role='status' className='border-b border-gray-200 dark:border-gray-800 px-6 py-3 text-sm font-outfit text-black dark:text-gray-200'>{data.notice}</p>}
      <div className={`grid gap-8 p-6 ${member ? '' : 'grid-cols-[1fr_20rem]'}`}>
        <div className='flex flex-col'>
          <div className='flex items-center gap-2'>
            <p className='text-2xl font-outfit text-black dark:text-gray-200'>{member ? 'Member' : 'Free account'}</p>
            {member && <span className='rounded-full bg-mygold px-2.5 py-0.5 text-xs font-outfit text-black dark:text-gray-200'>Active</span>}
          </div>
          <div className='mt-6 flex flex-col gap-5'>
            {member
              ? <div className='flex items-baseline justify-between'>
                  <p className='text-sm font-outfit text-gray-500 dark:text-gray-400'>Runs</p>
                  <p className='text-sm font-outfit text-black dark:text-gray-200'>Unlimited</p>
                </div>
              : <Meter label='Runs' used={data.runsUsed} of={data.runLimit} />}
            <Meter label='Saved systems' used={data.systemsUsed} of={data.systemLimit} />
          </div>
          {!member && (
            <p className='mt-6 text-xs font-light font-outfit leading-relaxed text-gray-400 dark:text-gray-500'>
              Free accounts keep one system and get two runs in total. Members get unlimited runs and up to 20 saved systems.
            </p>
          )}
          {member && (
            <div className='mt-6'>
              <a
                href={`${STRIPE_PORTAL_URL}?prefilled_email=${encodeURIComponent(data.email)}`}
                target='_blank'
                rel='noopener noreferrer'
                className={`inline-block ${buttonClass}`}
              >
                Manage subscription
              </a>
              <p className='mt-2 text-xs font-light font-outfit text-gray-400 dark:text-gray-500'>Opens Stripe, which emails you a code to sign in.</p>
            </div>
          )}
        </div>
        {!member && (
          <MemberCard
            onSubscribe={async (plan) => {
              setNotice('Opening checkout…')
              setNotice((await actions.subscribe(plan)) ?? 'Opening checkout…')
            }}
            lead
            notice={notice}
          />
        )}
      </div>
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
    <Section id='account' title='Account' note='Who you are in Meldia Flow.'>
      <div className='divide-y divide-gray-100 dark:divide-gray-800'>
        <Row title='Name' note='Used in your welcome.'>
          <div>
            <div className='flex items-center gap-2'>
              <input
                value={name}
                onChange={e => { setName(e.target.value); setNameState({ busy: false }) }}
                onKeyDown={e => { if (e.key === 'Enter' && nameChanged) saveName() }}
                maxLength={60}
                aria-label='Name'
                aria-invalid={!!nameState.error}
                className={`${fieldClass} w-48 ${nameState.error ? 'border-red-400' : ''}`}
              />
              <button
                type='button'
                disabled={!nameChanged || nameState.busy}
                onClick={saveName}
                className='rounded-full bg-black dark:bg-gray-200 dark:text-black px-4 py-2 text-sm font-outfit text-white transition-colors hover:bg-gray-800 dark:hover:bg-white cursor-pointer disabled:cursor-default disabled:bg-gray-200 dark:disabled:bg-gray-700 disabled:text-gray-400 dark:disabled:text-gray-500'
              >
                {nameState.busy ? 'Saving...' : 'Save'}
              </button>
            </div>
            {nameState.error && <p role='alert' className='mt-1 text-xs font-outfit text-red-600'>{nameState.error}</p>}
            {nameState.done && !nameChanged && <p role='status' className='mt-1 text-xs font-outfit text-green-600'>Saved.</p>}
          </div>
        </Row>
        <Row title='Email' note='You sign in with this. It can’t be changed yet.'>
          <p className='text-sm font-outfit text-gray-500 dark:text-gray-400'>{data.email}</p>
        </Row>
        {changing ? (
          <form noValidate onSubmit={e => { e.preventDefault(); submitPassword() }} className='p-5'>
            <p className='text-sm font-outfit text-black dark:text-gray-200'>Change password</p>
            <div className='mt-3 grid max-w-sm gap-3'>
              <PasswordField id='current-password' label='Current password' value={pw.current} onChange={setField('current')} shown={shown} error={pwErrors.current} onToggle={() => setShown(v => !v)} autoComplete='current-password' />
              <PasswordField id='new-password' label='New password' value={pw.next} onChange={setField('next')} shown={shown} error={pwErrors.next} autoComplete='new-password' />
              <PasswordField id='confirm-password' label='Type the new one again' value={pw.confirm} onChange={setField('confirm')} shown={shown} error={pwErrors.confirm} autoComplete='new-password' />
              <p className='-mt-1 text-xs font-light font-outfit text-gray-400 dark:text-gray-500'>At least {MIN_PASSWORD} characters</p>
            </div>
            {pwForm.error && <p role='alert' className='mt-3 text-sm font-outfit text-red-600'>{pwForm.error}</p>}
            <div className='mt-4 flex gap-2'>
              <button type='button' onClick={closePassword} disabled={pwForm.busy} className={buttonClass}>Cancel</button>
              <button type='submit' disabled={pwForm.busy} className='rounded-full bg-black dark:bg-gray-200 dark:text-black px-4 py-2 text-sm font-outfit text-white transition-colors hover:bg-gray-800 dark:hover:bg-white cursor-pointer disabled:cursor-wait disabled:opacity-60'>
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
      </div>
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
    <Section id='data' title='Your data' note='Yours to take, or to clear.'>
      <div className='divide-y divide-gray-100 dark:divide-gray-800'>
        <Row
          title='Download my systems'
          note={downloadFailed ? 'That didn’t work. Check your connection and try again.' : 'A file with every system you’ve saved, in plain text you can open anywhere.'}
        >
          <button type='button' onClick={download} disabled={downloading || none} className={`${buttonClass} flex items-center gap-2 disabled:cursor-default disabled:opacity-50`}>
            <i className='bx bx-download text-base'></i>{downloading ? 'Preparing...' : 'Download'}
          </button>
        </Row>
        <Row title='Delete all my saved systems' note={none ? 'You have no saved systems.' : 'Removes every saved system from your account for good. Your account stays.'}>
          <button type='button' onClick={() => setConfirming(true)} disabled={none} className='rounded-full border border-red-200 dark:border-red-500/30 bg-white dark:bg-gray-900 px-4 py-2 text-sm font-outfit text-red-600 transition-colors hover:border-red-600 hover:bg-red-50 dark:hover:bg-red-500/20 cursor-pointer disabled:cursor-default disabled:opacity-50 disabled:hover:border-red-200 dark:disabled:hover:border-red-500/30 disabled:hover:bg-white dark:disabled:hover:bg-gray-900'>
            Delete all
          </button>
        </Row>
        <Row
          title='Delete my account'
          note={data.contactEmail
            ? `Want the account gone too? Email us at ${data.contactEmail} and we’ll remove it and everything in it.`
            : 'Want the account gone too? Tell us with the Feedback link in the app and we’ll remove it and everything in it.'}
        />
      </div>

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

function AboutSection({ contactEmail }: { contactEmail?: string }) {
  return (
    <Section id='about' title='About' note='How we treat your money data.'>
      <div className='space-y-3 p-6 text-sm font-light font-outfit leading-relaxed text-gray-600 dark:text-gray-300'>
        <p>Without an account, your system lives only in the tab you’re using. We don’t keep it, and it’s gone when you close the tab.</p>
        <p>With an account, your saved systems are stored for you and nobody else can open them. We never sell your data.</p>
        <p>When you send us feedback, we keep your answer and the kind of result you got, never your numbers.</p>
        <p className='pt-1 text-xs text-gray-400 dark:text-gray-500'>{contactEmail ? `Questions? ${contactEmail} · ` : ''}Meldia Flow v{APP_VERSION}</p>
      </div>
    </Section>
  )
}

function GuestSection({ actions }: { actions: SettingsActions }) {
  return (
    <Section id='account' title='Account' note='You’re using Meldia Flow as a guest.'>
      <div className='flex items-center justify-between gap-6 p-6'>
        <div>
          <p className='text-lg font-outfit text-black dark:text-gray-200'>Sign up to manage your account</p>
          <p className='mt-1 text-sm font-light font-outfit leading-relaxed text-gray-500 dark:text-gray-400'>A free account keeps one system and gets two runs. Members get unlimited runs and up to 20 saved systems.</p>
        </div>
        <div className='flex shrink-0 gap-2'>
          <button type='button' onClick={actions.onLogIn} className={buttonClass}>Log in</button>
          <button type='button' onClick={actions.onSignUp} className='rounded-full bg-black dark:bg-gray-200 dark:text-black px-4 py-2 text-sm font-outfit text-white transition-colors hover:bg-gray-800 dark:hover:bg-white cursor-pointer'>Sign up free</button>
        </div>
      </div>
    </Section>
  )
}

export default function SettingsPage({ data, actions }: { data: SettingsData; actions: SettingsActions }) {
  const guest = data.view === 'guest'
  const nav = guest ? [{ id: 'account', label: 'Account' }, { id: 'about', label: 'About' }] : SECTIONS
  return (
    <div className='min-h-screen bg-gray-50 dark:bg-gray-800/60'>
      <header className='flex items-center justify-between px-10 py-5'>
        <Link href='/app' className='flex items-center gap-2 text-sm font-outfit text-gray-500 dark:text-gray-400 transition-colors hover:text-black dark:hover:text-gray-200'>
          <i className='bx bx-arrow-back text-lg'></i>
          Back to your FlowMap
        </Link>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src='/logo/meldia-flow-logo.svg' alt='Meldia Flow' className='h-8 w-auto' />
      </header>

      <div className='mx-auto max-w-5xl px-10 pb-24 pt-4'>
        <p className='text-4xl font-outfit text-black dark:text-gray-200'>Settings</p>
        <div className='mt-10 grid grid-cols-[10rem_1fr] gap-14'>
          <nav className='sticky top-10 self-start'>
            <ul className='flex flex-col gap-1'>
              {nav.map((s, i) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-outfit transition-colors ${i === 0 ? 'bg-white dark:bg-gray-900 text-black dark:text-gray-200 shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-black dark:hover:text-gray-200'}`}>
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className='flex flex-col gap-12'>
            {guest
              ? <><GuestSection actions={actions} /><AboutSection contactEmail={data.contactEmail} /></>
              : <><PlanSection data={data} actions={actions} /><AccountSection data={data} actions={actions} /><DataSection data={data} actions={actions} /><AboutSection contactEmail={data.contactEmail} /></>}
          </div>
        </div>
      </div>
    </div>
  )
}
