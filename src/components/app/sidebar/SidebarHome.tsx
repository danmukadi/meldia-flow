'use client'

import type { ReactNode } from 'react'
import type { SystemStats } from '@/lib/flow/stats'
import { formatDollars } from '@/lib/flow/money'
import Sterling from '../Sterling'
import SavedSystems, { type SavedSystem } from './SavedSystems'

// The sidebar's Home tab: the open system, its health and the one thing to do next, a month of its money, and the saved
// systems. Before there's a system: the welcome, and Sterling asleep.

const label = 'font-jetbrains-mono text-xs font-extralight text-gray-500 dark:text-gray-400'

// Four groups of five gold squares: a group for each quarter of health (systemHealth in lib/flow/stats.ts)
function HealthSquares({ health }: { health: number }) {
  return (
    <div className='grid grid-cols-4 gap-2.5' aria-hidden>
      {[0, 25, 50, 75].map(from => (
        <div key={from} className='grid grid-cols-5 gap-[3px]'>
          {[0, 1, 2, 3, 4].map(i => (
            <span
              key={i}
              className={`aspect-square transition-colors duration-300 motion-reduce:transition-none ${health > from ? 'bg-mygold' : 'bg-gray-200 dark:bg-gray-800'}`}
              style={{ transitionDelay: `${i * 40}ms` }}
            />
          ))}
        </div>
      ))}
    </div>
  )
}

// Are you sure? The cards that would go too glow on the grid meanwhile.
function ConfirmDelete({ name, connected, onCancel, onDelete }: { name: string; connected: number; onCancel: () => void; onDelete: () => void }) {
  return (
    <div className='mt-4 rounded-lg border border-dashed border-red-300 bg-red-50/60 p-3 dark:border-red-500/40 dark:bg-red-500/10'>
      <p className='break-words text-sm font-outfit text-red-700 dark:text-red-300'>Delete {name || 'this system'}?</p>
      <p className='mt-1 text-xs font-jetbrains-mono font-extralight leading-relaxed text-red-600/90 dark:text-red-300/90'>
        {connected > 0 ? (
          <>
            This also deletes <span className='font-normal text-red-700 dark:text-red-300'>all {connected} connected card{connected === 1 ? '' : 's'}</span>, glowing red on the grid. This can&apos;t be undone.
          </>
        ) : (
          <>Deleting a system also deletes every card connected to it. Nothing is connected right now, so only the system goes. This can&apos;t be undone.</>
        )}
      </p>
      <div className='mt-3 flex justify-end gap-2'>
        <button type='button' onClick={onCancel} className='cursor-pointer rounded-full px-3 py-1 text-xs font-jetbrains-mono text-gray-600 transition-colors hover:bg-white dark:text-gray-300 dark:hover:bg-gray-900'>
          Cancel
        </button>
        <button type='button' autoFocus onClick={onDelete} className='cursor-pointer rounded-full bg-red-600 px-3 py-1 text-xs font-jetbrains-mono text-white transition-colors hover:bg-red-700'>
          Yes, delete it
        </button>
      </div>
    </div>
  )
}

interface SidebarHomeProps {
  hasSystem: boolean
  systemName: string
  isNamingSystem: boolean // the name is still being typed
  createdLabel: string
  isConfirmingDelete: boolean
  onAskDelete: () => void
  onCancelDelete: () => void
  onDelete: () => void
  connectedCount: number // cards that would be deleted with the system
  health: number
  nextStep: string
  stats: SystemStats
  month: { income: number; bills: number; savings: number }
  accountsOn: boolean
  isSignedIn: boolean
  onSignIn: () => void
  onSignOut: () => void
  savedSystems: SavedSystem[]
  activeSystemId: string | null
  isLoadingSaved: boolean
  canStartNew: boolean
  onStartNew: () => void
  onOpenSaved: (id: string) => void
  onRenameSaved: (system: SavedSystem) => void
  onDeleteSaved: (system: SavedSystem) => void
  systemLimit: number
  footer: ReactNode // the feedback link
}

export default function SidebarHome({ hasSystem, systemName, isNamingSystem, createdLabel, isConfirmingDelete, onAskDelete, onCancelDelete, onDelete, connectedCount, health, nextStep, stats, month, accountsOn, isSignedIn, onSignIn, onSignOut, savedSystems, activeSystemId, isLoadingSaved, canStartNew, onStartNew, onOpenSaved, onRenameSaved, onDeleteSaved, systemLimit, footer }: SidebarHomeProps) {
  const cards = (type: string) => stats.types.find(t => t.type === type)?.count ?? 0
  const money = [
    { type: 'Income', monthly: month.income, count: cards('Income') },
    { type: 'Expenses', monthly: month.bills, count: cards('Expenses') },
    { type: 'Savings', monthly: month.savings, count: cards('Savings') },
  ]
  const numbers = [
    { name: 'Cards', value: stats.components },
    { name: 'Connections', value: stats.connections },
    { name: 'Unlinked', value: stats.unlinked },
  ]

  return (
    <div className='no-scrollbar flex h-full flex-col overflow-y-auto px-6 pb-8 pt-10 text-black dark:text-gray-200'>
      {/* The logo, with log out (or, for a guest, a "Sign in" button) across from it */}
      <div className='flex min-h-10 items-center justify-between'>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src='/logo/meldia-flow-logo.svg' alt='Meldia Flow' className='h-10 w-auto' />
        {accountsOn && (isSignedIn ? (
          <button
            type='button'
            title='Log out'
            aria-label='Log out'
            onClick={onSignOut}
            className='flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-dashed border-gray-300 text-gray-500 transition-colors hover:border-gray-500 hover:bg-gray-100 hover:text-black dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-200'
          >
            <i className='bx bxs-door-open text-lg'></i>
          </button>
        ) : (
          <button type='button' onClick={onSignIn} className='cursor-pointer rounded-full bg-black px-4 py-2 font-outfit text-sm text-white transition-colors hover:bg-gray-800 dark:bg-gray-200 dark:text-black dark:hover:bg-white'>
            Sign in
          </button>
        ))}
      </div>

      {hasSystem ? (
        <>
          {/* The open system */}
          <div className='mt-8 flex items-start justify-between gap-3'>
            <h2 className={`min-w-0 text-balance break-words font-outfit text-3xl leading-tight ${systemName ? '' : 'text-gray-400 dark:text-gray-500'}`}>{systemName || 'Unnamed'}</h2>
            {!isNamingSystem && !isConfirmingDelete && (
              <button
                type='button'
                title='Delete system'
                aria-label='Delete system'
                onClick={onAskDelete}
                className='mt-1 flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border border-dashed border-gray-300 text-gray-400 transition-colors hover:border-red-500 hover:bg-red-50 hover:text-red-600 dark:border-gray-700 dark:text-gray-500 dark:hover:bg-red-500/20'
              >
                <i className='bx bx-x text-base'></i>
              </button>
            )}
          </div>
          <p className={`mt-2 flex items-center gap-2 ${label}`}>
            <span className='h-2 w-2 rounded-full bg-green-500' />
            Active, created {createdLabel}
          </p>
          {isConfirmingDelete && <ConfirmDelete name={systemName} connected={connectedCount} onCancel={onCancelDelete} onDelete={onDelete} />}

          {/* Health, the one thing to do next, and the numbers behind it */}
          <div className='mt-9'>
            <div className='mb-3 flex items-baseline justify-between'>
              <p className='font-outfit text-sm'>Health</p>
              <p className='font-sans-flex text-2xl font-medium tabular-nums'>{health}%</p>
            </div>
            <HealthSquares health={health} />
            <p className='mt-3 text-pretty font-outfit text-sm font-light leading-relaxed text-gray-500 dark:text-gray-400'>{nextStep}</p>
            <dl className='mt-5 grid grid-cols-3'>
              {numbers.map(({ name, value }) => (
                <div key={name} className='flex flex-col-reverse justify-end'>
                  <dt className={`mt-0.5 ${label}`}>{name}</dt>
                  <dd className='font-sans-flex text-xl tabular-nums'>{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* A month of the system. What's left over isn't here: that's for a run to say. */}
          <div className='mt-9'>
            <p className='font-outfit text-sm'>Each month</p>
            <ul className='mt-2 divide-y divide-gray-200 border-y border-gray-200 dark:divide-gray-800 dark:border-gray-800'>
              {money.map(({ type, monthly, count }) => (
                <li key={type} className='flex items-baseline justify-between gap-4 py-3'>
                  <span className='font-outfit text-base'>
                    {type}
                    <span className={`ml-2 ${label}`}>{count === 0 ? 'none yet' : `${count} card${count === 1 ? '' : 's'}`}</span>
                  </span>
                  <span className={`font-sans-flex text-xl tabular-nums ${count === 0 ? 'text-gray-300 dark:text-gray-600' : ''}`}>{formatDollars(monthly)}</span>
                </li>
              ))}
            </ul>
          </div>
        </>
      ) : (
        <>
          <h2 className='mt-8 font-outfit text-3xl leading-tight'>Your FlowMap</h2>
          <p className='mt-3 text-pretty font-outfit text-sm font-light leading-relaxed text-gray-600 dark:text-gray-300'>
            Meldia Flow maps how your money moves. Add your income, bills and accounts as cards, connect them, and see where every dollar goes each week, month and year.
          </p>
          {/* not while their account loads: a system may be about to open */}
          {!isLoadingSaved && (
            <div className='flex flex-col items-center py-16'>
              <Sterling size={88} arrive='sleep' />
              <p className='mt-6 font-outfit text-sm text-gray-500 dark:text-gray-400'>Create a system to wake Sterling up.</p>
            </div>
          )}
        </>
      )}

      {/* a guest with an empty board has nothing to save yet */}
      {(isSignedIn || canStartNew) && (
        <SavedSystems systems={savedSystems} activeId={activeSystemId} isSignedIn={isSignedIn} isLoading={isLoadingSaved} canStartNew={canStartNew} onStartNew={onStartNew} onOpen={onOpenSaved} onRename={onRenameSaved} onDelete={onDeleteSaved} limit={systemLimit} />
      )}

      {/* Feedback, always there at the foot of the sidebar */}
      {footer && <div className='-mx-3 mt-auto pt-6'>{footer}</div>}
    </div>
  )
}
