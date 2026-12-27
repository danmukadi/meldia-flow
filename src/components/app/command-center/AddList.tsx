'use client'

import Sterling from '@/components/app/Sterling'

// Command Center: the list of things to add (+ search), Sterling's tip and the
// Run system button. The default view once a system exists.

// Things the + button can add, each shown as a solid dot + name.
export type AddOptionId = 'system' | 'income' | 'expense' | 'saving'
export interface AddOption { id: AddOptionId; label: string; color: string }
export const ADD_OPTIONS: AddOption[] = [
  { id: 'system', label: 'System', color: '#FFC700' }, // Meldia gold
  { id: 'income', label: 'Income', color: '#22c55e' },
  { id: 'expense', label: 'Expense', color: '#ef4444' },
  { id: 'saving', label: 'Saving', color: '#0D6EFD' }, // Meldia blue
]

// Hover on Run system: a gold glow that breathes in and out.
const RUN_GLOW_CSS = `
@keyframes run-glow {
  0%, 100% { box-shadow: 0 0 14px 2px rgba(255, 199, 0, 0.35); }
  50% { box-shadow: 0 0 26px 7px rgba(255, 199, 0, 0.7); }
}
.run-system-button:not(:disabled):hover { animation: run-glow 1.2s ease-in-out infinite; }
`

interface AddListProps {
  addInputRef: React.RefObject<HTMLInputElement | null>
  hasSystem: boolean
  addQuery: string
  setAddQuery: (query: string) => void
  closeAddMode: () => void
  addResults: AddOption[]
  handleAddChoice: (id: AddOptionId) => void
  lockedIds: AddOptionId[] // a guest is at the limit for these: they get a lock, and clicking asks them to sign up
  nextStepMessage: string
  canRunSystem: boolean
  runSystem: () => void
  runState: 'idle' | 'analyzing' | 'done'
}

export default function AddList({ addInputRef, hasSystem, addQuery, setAddQuery, closeAddMode, addResults, handleAddChoice, lockedIds, nextStepMessage, canRunSystem, runSystem, runState }: AddListProps) {
  return (
    // Command Center - add list: search bar with a list of things to add.
    // The default view once a system exists.
    <div data-no-drag className="relative flex h-[420px] flex-col bg-white dark:bg-gray-900 rounded-lg shadow-md cursor-default">
      <div className="flex items-center gap-2 border-b border-gray-100 dark:border-gray-800 px-4 py-3">
        <i className="bx bx-search text-base text-gray-400 dark:text-gray-500"></i>
        <input
          ref={addInputRef}
          autoFocus={!hasSystem}
          value={addQuery}
          onChange={e => setAddQuery(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Escape') {
              if (hasSystem) setAddQuery('');
              else closeAddMode();
            }
            if (e.key === 'Enter' && addResults[0]) handleAddChoice(addResults[0].id);
          }}
          placeholder="What do you want to add?"
          className="flex-1 bg-transparent text-sm font-outfit text-black dark:text-gray-200 placeholder:text-gray-400 dark:placeholder:text-gray-500 outline-none"
        />
        {/* Close only when the list was opened with + (no system yet) */}
        {!hasSystem && (
          <button
            type="button"
            title="Close"
            onClick={closeAddMode}
            className="flex h-6 w-6 items-center justify-center rounded-full text-gray-400 dark:text-gray-500 transition-colors hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-black dark:hover:text-gray-200 cursor-pointer"
          >
            <i className="bx bx-x text-base"></i>
          </button>
        )}
      </div>

      <ul className="flex flex-col p-2">
        {addResults.map(option => (
          <li key={option.id}>
            <button
              type="button"
              onClick={() => handleAddChoice(option.id)}
              title={lockedIds.includes(option.id) ? 'Sign up to add more' : undefined}
              className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm font-outfit text-gray-700 dark:text-gray-300 transition-colors hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer"
            >
              <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: option.color }} />
              {option.label}
              {lockedIds.includes(option.id) && <i className="bx bx-lock-alt ml-auto text-sm text-gray-400 dark:text-gray-500"></i>}
            </button>
          </li>
        ))}
        {addResults.length === 0 && (
          <li className="px-3 py-2 text-xs font-jetbrains-mono font-extralight text-gray-400 dark:text-gray-500">No matches</li>
        )}
      </ul>

      {/* With a system: Sterling at the bottom with a nudge toward the next step */}
      {hasSystem && (
        <div className="mt-auto border-t border-gray-100 dark:border-gray-800 px-5 py-4">
          <div className="flex items-center gap-3">
            <Sterling size={24} />
            <p className="text-xs font-jetbrains-mono font-extralight text-gray-500 dark:text-gray-400 leading-relaxed">{nextStepMessage}</p>
          </div>
          {/* Once there's a system, an income and an expense, the system
              can be run for results */}
          {canRunSystem && (
            <>
              {/* hover: a gold glow that breathes */}
              <style>{RUN_GLOW_CSS}</style>
              <button
                type="button"
                onClick={runSystem}
                disabled={runState !== 'idle'}
                className={`run-system-button mt-3 flex w-full items-center justify-center gap-2 rounded-full py-2 text-xs font-jetbrains-mono text-white transition-all duration-300 ${
                  runState === 'done'
                    ? 'bg-green-500 scale-105 shadow-[0_0_14px_3px_rgba(34,197,94,0.45)]'
                    : runState === 'analyzing'
                      ? 'bg-black dark:bg-gray-200 dark:text-black shadow-[0_0_18px_4px_rgba(255,199,0,0.5)] cursor-wait'
                      : 'bg-black dark:bg-gray-200 dark:text-black shadow-[0_0_14px_2px_rgba(255,199,0,0.35)] cursor-pointer'
                }`}
              >
                {runState === 'done' ? (
                  <><i className="bx bx-check text-base"></i>System analyzed</>
                ) : runState === 'analyzing' ? (
                  <><i className="bx bx-loader-alt bx-spin text-base text-mygold"></i>Analyzing...</>
                ) : (
                  <><i className="bx bx-play text-base text-mygold"></i>Run system</>
                )}
              </button>
            </>
          )}
        </div>
      )}

      {/* V1: with no system yet, System is the only choice */}
      {!hasSystem && (
        <p className="mt-auto px-5 pb-4 text-xs font-jetbrains-mono font-extralight text-gray-400 dark:text-gray-500 leading-relaxed">
          Start with a system. Income, Expense and Saving unlock once you have one.
        </p>
      )}
    </div>
  )
}
