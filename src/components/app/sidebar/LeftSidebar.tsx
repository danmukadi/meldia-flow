'use client'

import type { SystemStats } from '@/lib/flow/stats'
import type { Analysis } from '@/lib/flow/results'
import ResultsPanel from './ResultsPanel'
import ResultsStart from './ResultsStart'
import SolutionDetail from './SolutionDetail'
import { FeedbackLink } from '../feedback/FeedbackPrompts'
import { sendPrompt } from '../feedback/sendFeedback'
import SavedSystems, { type SavedSystem } from './SavedSystems'

// The left sidebar: the active system, its stats, saved systems, the tabs on
// its edge, and the logo tab that opens it.

export const SIDEBAR_TABS = [
  { id: 'home', label: 'Home', icon: 'bx-home-alt' },
  { id: 'results', label: 'Results', icon: 'bx-bar-chart-alt-2' },
  { id: 'retract', label: 'Retract', icon: 'bx-chevron-left' }, // closes the sidebar
  { id: 'settings', label: 'Settings', icon: 'bx-cog' },
]

// Longest system name shown before it's cut off with "…".
const SIDEBAR_NAME_MAX = 15

const pad2 = (n: number) => String(n).padStart(2, '0')

interface LeftSidebarProps {
  isSidebarExpanded: boolean
  setIsSidebarExpanded: (expanded: boolean) => void
  isSidebarHovered: boolean
  setIsSidebarHovered: (hovered: boolean) => void
  sidebarTab: string
  setSidebarTab: (tab: string) => void
  hasSystem: boolean
  systemName: string
  isNamingSystem: boolean
  isConfirmingDelete: boolean
  setIsConfirmingDelete: (confirming: boolean) => void
  cancelDelete: () => void
  deleteSystem: () => void
  pushHistory: () => void
  systemComponentIds: Set<string>
  createdLabel: string
  health: number
  stats: SystemStats
  savedSystems: SavedSystem[]
  activeSystemId: string | null
  isSignedIn: boolean
  userName: string | null // the name they signed up with
  accountsOn: boolean // accounts are set up and we know whether someone is signed in
  onSignIn: () => void
  onSignUp: () => void // from a guest's result: sign up for a true result
  onSignOut: () => void
  isLoadingSaved: boolean
  canStartNew: boolean
  onStartNew: () => void
  onOpenSaved: (id: string) => void
  onOpenSettings: () => void // Settings is a page of its own
  onRenameSaved: (system: SavedSystem) => void
  onDeleteSaved: (system: SavedSystem) => void
  systemLimit: number
  // the solution open on the Results tab (the grid shows its suggested edit)
  analysis: Analysis // what a run finds, worked out from the board
  openSolutionId: string | null
  onOpenSolution: (id: string | null) => void
  resultsIntroId: number // goes up with every run: a new one replays the Results intro
  introPending: boolean // a run is waiting to play its intro on the Results tab
  setIntroPending: (pending: boolean) => void
}

export default function LeftSidebar({ isSidebarExpanded, setIsSidebarExpanded, isSidebarHovered, setIsSidebarHovered, sidebarTab, setSidebarTab, hasSystem, systemName, isNamingSystem, isConfirmingDelete, setIsConfirmingDelete, cancelDelete, deleteSystem, pushHistory, systemComponentIds, createdLabel, health, stats, savedSystems, activeSystemId, isSignedIn, userName, accountsOn, onSignIn, onSignUp, onSignOut, isLoadingSaved, canStartNew, onStartNew, onOpenSaved, onOpenSettings, onRenameSaved, onDeleteSaved, systemLimit, openSolutionId, onOpenSolution, resultsIntroId, introPending, setIntroPending, analysis }: LeftSidebarProps) {
  const openSolution = analysis.solutions.find(s => s.id === openSolutionId)
  // Before the first run, the Results tab is a checklist of what it takes to get results.
  const hasRun = resultsIntroId > 0
  const count = (type: string) => stats.types.find(t => t.type === type)?.count ?? 0
  const resultsSteps = [
    { label: 'Create your system', done: hasSystem },
    { label: 'Add an income', done: count('Income') > 0 },
    { label: 'Add an expense', done: count('Expenses') > 0 },
    { label: 'Press Run system', done: hasRun },
  ]

  return (
    <>
      {/* Expanded sidebar */}
      <div
        className={`fixed left-0 top-0 h-screen w-[22rem] bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm shadow-lg z-50 transition-transform duration-500 ease-in-out ${isSidebarExpanded ? 'translate-x-0' : '-translate-x-full'
          }`}
      >
        {/* Tabs sticking out of the sidebar's right edge. They ride along with
            the sidebar and hide while it's closed (the logo tab shows then). */}
        <div
          className={`absolute left-full top-1/2 -translate-y-1/2 flex flex-col gap-2 transition-opacity duration-300 ${isSidebarExpanded ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
        >
          {SIDEBAR_TABS.map(tab => (
            <button
              key={tab.id}
              type='button'
              title={tab.label}
              onClick={() => {
                if (tab.id === 'retract') {
                  setIsSidebarExpanded(false);
                } else if (tab.id === 'settings') {
                  onOpenSettings();
                } else {
                  setSidebarTab(tab.id);
                }
              }}
              className={`w-12 h-9 shadow-lg rounded-r-xl flex items-center justify-center transition-colors duration-300 cursor-pointer ${sidebarTab === tab.id ? 'bg-black dark:bg-gray-200 dark:text-black text-white' : 'bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
            >
              <i className={`bx ${tab.icon} text-base`}></i>
            </button>
          ))}
        </div>

        {/* Sidebar content: the Results tab, or the home view for every other tab */}
        <div className={`no-scrollbar flex flex-col mt-10 h-full gap-5 overflow-y-auto px-6 ${sidebarTab === 'results' ? 'pb-10' : 'pb-24'}`}>
          {sidebarTab === 'results' ? (!hasRun
            ? <ResultsStart steps={resultsSteps} />
            : openSolution
            ? <SolutionDetail key={openSolution.id} solution={openSolution} analysis={analysis} feedbackOn={accountsOn} onBack={() => onOpenSolution(null)} />
            : <ResultsPanel key={resultsIntroId} analysis={analysis} isGuest={accountsOn && !isSignedIn} feedbackOn={accountsOn} onSignUp={onSignUp} onOpenSolution={onOpenSolution} introPending={introPending} setIntroPending={setIntroPending} />
          ) : <>
          <div>
             {/* The logo, with log out (or, for a guest, a "Sign in" button) across from it */}
             <div className='mb-6 flex items-center justify-between'>
               <img src='/logo/meldia-flow-logo.svg' alt='Meldia Flow' className='h-10 w-auto' />
               {accountsOn && (isSignedIn ? (
                 <button
                   type='button'
                   title='Log out'
                   aria-label='Log out'
                   onClick={onSignOut}
                   className='flex h-9 w-9 items-center justify-center rounded-full border border-dashed border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-500 dark:text-gray-400 transition-colors hover:border-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-black dark:hover:text-gray-200 cursor-pointer'
                 >
                   <i className='bx bxs-door-open text-lg'></i>
                 </button>
               ) : (
                 <button
                   type='button'
                   onClick={onSignIn}
                   className='rounded-full bg-black dark:bg-gray-200 px-4 py-2 text-sm font-outfit text-white dark:text-black transition-colors hover:bg-gray-800 dark:hover:bg-white cursor-pointer'
                 >
                   Sign in
                 </button>
               ))}
             </div>
             <p className='text-sm font-light font-outfit'>
               {isSignedIn ? (userName ? `Welcome back, ${userName.split(' ')[0]}!` : 'Welcome back!') : 'Welcome!'}
             </p>
          <p className='text-3xl font-outfit'>Your FlowMap</p>
          <p className='mt-8 text-sm font-light font-outfit leading-relaxed'>
            Meldia Flow maps how your money moves. Add your income, bills and accounts as cards, connect them, and see where every dollar goes each week, month and year.
          </p>
          </div>

          {/* Active system indicator */}
          <div className='mt-[2rem]'>
            <p className='text-xs font-jetbrains-mono font-extralight text-gray-500 dark:text-gray-400'>Currently active:</p>
            <div className='mt-1 flex items-center gap-2.5'>
              {/* green + pinging when a system is active, gray when there's none */}
              <span className='relative flex h-2.5 w-2.5'>
                {hasSystem && <span className='absolute inline-flex h-full w-full animate-ping rounded-full bg-green-500 opacity-75' />}
                <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${hasSystem ? 'bg-green-500 shadow-[0_0_8px_2px_rgba(34,197,94,0.6)]' : 'bg-gray-300 dark:bg-gray-700'}`} />
              </span>
              {/* Max 15 characters here so the name never runs into the delete button */}
              <p
                title={systemName.length > SIDEBAR_NAME_MAX ? systemName : undefined}
                className={`min-w-0 truncate text-xl font-jetbrains-mono ${hasSystem && systemName ? 'text-black dark:text-gray-200' : 'text-gray-300 dark:text-gray-600'}`}
              >
                {hasSystem
                  ? systemName
                    ? systemName.length > SIDEBAR_NAME_MAX ? `${systemName.slice(0, SIDEBAR_NAME_MAX).trimEnd()}…` : systemName
                    : 'Unnamed'
                  : 'No system yet'}
              </p>
              {/* Delete system: x in a dashed circle, across from the name */}
              {/* hidden while the name is still being typed */}
              {hasSystem && !isNamingSystem && !isConfirmingDelete && (
                <button
                  type='button'
                  title='Delete system'
                  onClick={() => setIsConfirmingDelete(true)}
                  className='ml-auto flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-dashed border-gray-300 dark:border-gray-700 text-gray-400 dark:text-gray-500 transition-colors hover:border-red-500 hover:bg-red-50 dark:hover:bg-red-500/20 hover:text-red-600 cursor-pointer'
                >
                  <i className='bx bx-x text-base'></i>
                </button>
              )}
            </div>

            {/* Confirm step: are you sure? Affected components glow on the grid meanwhile. */}
            {hasSystem && isConfirmingDelete && (
              <div className='mt-3 rounded-lg border border-dashed border-red-300 bg-red-50/60 p-3'>
                <p className='text-sm font-outfit text-red-700 dark:text-red-300'>Delete {systemName || 'this system'}?</p>
                <p className='mt-1 text-xs font-jetbrains-mono font-extralight text-red-600/90 leading-relaxed'>
                  {systemComponentIds.size > 0 ? (
                    <>
                      This also deletes <span className='font-normal text-red-700 dark:text-red-300'>all {systemComponentIds.size} connected component{systemComponentIds.size === 1 ? '' : 's'}</span>, glowing red on the grid. This can&apos;t be undone.
                    </>
                  ) : (
                    <>Deleting a system also deletes every component connected to it. Nothing is connected right now, so only the system goes. This can&apos;t be undone.</>
                  )}
                </p>
                <div className='mt-3 flex justify-end gap-2'>
                  <button
                    type='button'
                    onClick={cancelDelete}
                    className='rounded-full px-3 py-1 text-xs font-jetbrains-mono text-gray-600 dark:text-gray-300 transition-colors hover:bg-white dark:hover:bg-gray-900 cursor-pointer'
                  >
                    Cancel
                  </button>
                  <button
                    type='button'
                    autoFocus
                    onClick={() => { pushHistory(); deleteSystem(); }}
                    className='rounded-full bg-red-600 px-3 py-1 text-xs font-jetbrains-mono text-white transition-colors hover:bg-red-700 cursor-pointer'
                  >
                    Yes, delete it
                  </button>
                </div>
              </div>
            )}
            <p className='mt-1 text-xs font-jetbrains-mono font-extralight text-gray-400 dark:text-gray-500'>Date created: {createdLabel}</p>
            <div className='mt-4 border-b border-gray-200 dark:border-gray-800' />

            {/* System metrics */}
            <div className='mt-4 flex flex-col gap-4'>
              {/* Health: how complete and connected the system is (see `health`) */}
              <div className='flex items-center justify-between gap-4'>
                <div>
                  <p className='text-xs font-jetbrains-mono font-extralight text-gray-400 dark:text-gray-500'>Health</p>
                  <p className='mt-1 text-2xl font-sans-flex text-black dark:text-gray-200 font-medium'>{health}%</p>
                </div>
                <button
                  type='button'
                  className='flex items-center gap-1.5 rounded-full bg-white dark:bg-gray-900 px-3 py-1.5 text-xs font-jetbrains-mono text-gray-600 dark:text-gray-300 shadow-md transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/60 cursor-pointer'
                >
                  <i className='bx bx-info-circle text-sm'></i>
                  More info
                </button>
              </div>

              <div className='border-b border-gray-200 dark:border-gray-800' />

              <div className='grid grid-cols-2 gap-x-4 gap-y-4'>
                <div>
                  <p className='text-xs font-jetbrains-mono font-extralight text-gray-400 dark:text-gray-500'># of components</p>
                  <p className='mt-1 text-2xl font-sans-flex text-black dark:text-gray-200'>{pad2(stats.components)}</p>
                </div>
                <div>
                  <p className='text-xs font-jetbrains-mono font-extralight text-gray-400 dark:text-gray-500'># of connections</p>
                  <p className='mt-1 text-2xl font-sans-flex text-black dark:text-gray-200'>{pad2(stats.connections)}</p>
                </div>
                <div>
                  <p className='text-xs font-jetbrains-mono font-extralight text-gray-400 dark:text-gray-500'>Unlinked components</p>
                  <p className='mt-1 text-2xl font-sans-flex text-black dark:text-gray-200'>{pad2(stats.unlinked)}</p>
                </div>
              </div>

              {/* Count of each component type */}
              <table className='w-full text-xs font-jetbrains-mono'>
                <thead>
                  <tr className='border-b border-gray-200 dark:border-gray-800 text-gray-400 dark:text-gray-500'>
                    <th className='pb-2 text-left font-extralight'>Type</th>
                    <th className='pb-2 text-right font-extralight'>Count</th>
                  </tr>
                </thead>
                <tbody className='divide-y divide-gray-100 dark:divide-gray-800'>
                  {stats.types.map(row => (
                    <tr key={row.type}>
                      <td className='py-1.5 font-extralight text-gray-600 dark:text-gray-300'>{row.type}</td>
                      <td className={`py-1.5 text-right font-sans-flex ${row.count ? 'text-black dark:text-gray-200' : 'text-gray-300 dark:text-gray-600'}`}>
                        {pad2(row.count)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Saved systems: from the user's account */}
          <SavedSystems systems={savedSystems} activeId={activeSystemId} isSignedIn={isSignedIn} isLoading={isLoadingSaved} canStartNew={canStartNew} onStartNew={onStartNew} onOpen={onOpenSaved} onRename={onRenameSaved} onDelete={onDeleteSaved} limit={systemLimit} />

          {/* Feedback, always there at the foot of the sidebar */}
          {accountsOn && (
            <div className='mt-auto pt-6'>
              <FeedbackLink onSend={data => sendPrompt('general', data, hasRun ? analysis : null)} />
            </div>
          )}
          </>}
        </div>

        {/* Results tab: the scrollbar is hidden, so the content fades out at the
            bottom edge to show there's more below */}
        {sidebarTab === 'results' && (
          <div className='pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-white dark:from-gray-900 to-transparent' />
        )}
      </div>

      {/* Retracted tab */}
      <button
        onClick={() => setIsSidebarExpanded(true)}
        onMouseEnter={() => setIsSidebarHovered(true)}
        onMouseLeave={() => setIsSidebarHovered(false)}
        className={`fixed left-0 top-1/2 -translate-y-1/2 w-14 h-16 shadow-lg rounded-r-xl flex items-center justify-center transition-all duration-500 ease-in-out z-40 ${isSidebarHovered ? 'bg-blue' : 'bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm'
          } ${isSidebarExpanded ? '-translate-x-14 opacity-0' : 'translate-x-0 opacity-100'
          }`}
      >
        {/* On hover the tab turns the logo's blue, leaving the white mark and gold f */}
        <img src='/logo/meldia-flow-logo.svg' alt='Meldia Flow' className='h-8 w-auto' />
      </button>
    </>
  )
}
