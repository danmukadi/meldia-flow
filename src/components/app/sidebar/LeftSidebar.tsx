'use client'

import type { SystemStats } from '@/lib/flow/stats'
import type { Analysis } from '@/lib/flow/results'
import ResultsPanel from './ResultsPanel'
import ResultsStart from './ResultsStart'
import SolutionDetail from './SolutionDetail'
import { FeedbackLink } from '../feedback/FeedbackPrompts'
import { sendPrompt } from '../feedback/sendFeedback'
import type { SavedSystem } from './SavedSystems'
import SidebarHome from './SidebarHome'

// The left sidebar: its Home (SidebarHome.tsx) and Results tabs, the tabs on its
// edge, and the logo tab that opens it.

export const SIDEBAR_TABS = [
  { id: 'home', label: 'Home', icon: 'bx-home-alt' },
  { id: 'results', label: 'Results', icon: 'bx-bar-chart-alt-2' },
  { id: 'retract', label: 'Retract', icon: 'bx-chevron-left' }, // closes the sidebar
  { id: 'settings', label: 'Settings', icon: 'bx-cog' },
]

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
  nextStep: string // the one thing the system needs next
  stats: SystemStats
  savedSystems: SavedSystem[]
  activeSystemId: string | null
  isSignedIn: boolean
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

export default function LeftSidebar({ isSidebarExpanded, setIsSidebarExpanded, isSidebarHovered, setIsSidebarHovered, sidebarTab, setSidebarTab, hasSystem, systemName, isNamingSystem, isConfirmingDelete, setIsConfirmingDelete, cancelDelete, deleteSystem, pushHistory, systemComponentIds, createdLabel, health, nextStep, stats, savedSystems, activeSystemId, isSignedIn, accountsOn, onSignIn, onSignUp, onSignOut, isLoadingSaved, canStartNew, onStartNew, onOpenSaved, onOpenSettings, onRenameSaved, onDeleteSaved, systemLimit, openSolutionId, onOpenSolution, resultsIntroId, introPending, setIntroPending, analysis }: LeftSidebarProps) {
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
        {sidebarTab === 'results' ? (
          <div className='no-scrollbar flex flex-col mt-10 h-full gap-5 overflow-y-auto px-6 pb-10'>
            {!hasRun
              ? <ResultsStart steps={resultsSteps} />
              : openSolution
              ? <SolutionDetail key={openSolution.id} solution={openSolution} analysis={analysis} feedbackOn={accountsOn} onBack={() => onOpenSolution(null)} />
              : <ResultsPanel key={resultsIntroId} analysis={analysis} isGuest={accountsOn && !isSignedIn} feedbackOn={accountsOn} onSignUp={onSignUp} onOpenSolution={onOpenSolution} introPending={introPending} setIntroPending={setIntroPending} />}
          </div>
        ) : (
          <SidebarHome
            hasSystem={hasSystem}
            systemName={systemName}
            isNamingSystem={isNamingSystem}
            createdLabel={createdLabel}
            isConfirmingDelete={isConfirmingDelete}
            onAskDelete={() => setIsConfirmingDelete(true)}
            onCancelDelete={cancelDelete}
            onDelete={() => { pushHistory(); deleteSystem(); }}
            connectedCount={systemComponentIds.size}
            health={health}
            nextStep={nextStep}
            stats={stats}
            month={analysis}
            accountsOn={accountsOn}
            isSignedIn={isSignedIn}
            onSignIn={onSignIn}
            onSignOut={onSignOut}
            savedSystems={savedSystems}
            activeSystemId={activeSystemId}
            isLoadingSaved={isLoadingSaved}
            canStartNew={canStartNew}
            onStartNew={onStartNew}
            onOpenSaved={onOpenSaved}
            onRenameSaved={onRenameSaved}
            onDeleteSaved={onDeleteSaved}
            systemLimit={systemLimit}
            footer={accountsOn && <FeedbackLink onSend={data => sendPrompt('general', data, hasRun ? analysis : null)} />}
          />
        )}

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
