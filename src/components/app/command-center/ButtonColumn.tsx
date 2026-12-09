'use client'

import { useAppTheme } from '../appTheme'

// The Command Center's round buttons: Add, Cut links, Undo, Save System, and the light / dark switch.

interface ButtonColumnProps {
  onAdd: () => void
  showAddList: boolean
  isCutMode: boolean
  toggleCutMode: () => void
  undo: () => void
  canUndo: boolean
  onSave: () => void
  saveState: SaveState
}

// Save System's feedback: spinning while saving, a green check when saved,
// red when it failed.
export type SaveState = 'idle' | 'saving' | 'saved' | 'error'
const SAVE_LOOK: Record<SaveState, { icon: string; style: string; label: string }> = {
  idle: { icon: 'bx-save', style: 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:text-teal-600 hover:bg-teal-100 dark:hover:bg-teal-500/20', label: 'Save System' },
  saving: { icon: 'bx-loader-alt bx-spin', style: 'bg-teal-100 dark:bg-teal-500/20 text-teal-600 cursor-wait', label: 'Saving...' },
  saved: { icon: 'bx-check', style: 'bg-green-500 text-white', label: 'Saved' },
  error: { icon: 'bx-error', style: 'bg-red-100 dark:bg-red-500/20 text-red-600', label: "Couldn't save - try again" },
}

export default function ButtonColumn({ onAdd, showAddList, isCutMode, toggleCutMode, undo, canUndo, onSave, saveState }: ButtonColumnProps) {
  const [theme, toggleTheme] = useAppTheme()
  return (
    <div className="flex flex-col gap-2">
      {/* Add button */}
      <div className="relative group">
        <button type='button'
          onClick={onAdd}
          className={`flex h-9 w-9 items-center justify-center rounded-full text-lg transition-colors ease-in cursor-pointer ${showAddList ? 'bg-green-100 dark:bg-green-500/20 text-green-600' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:text-green-600 hover:bg-green-100 dark:hover:bg-green-500/20'}`}>
          <i className='bx bx-plus'></i>
        </button>
        <div className="absolute right-full mr-2 top-1/2 -translate-y-1/2 px-2 py-1 bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-300 text-xs rounded shadow-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
          Add
        </div>
      </div>

      {/* Cut button: cut mode for removing connection lines */}
      <div className="relative group">
        <button type='button'
          onClick={toggleCutMode}
          className={`flex h-9 w-9 items-center justify-center rounded-full text-lg transition-colors ease-in cursor-pointer ${isCutMode ? 'bg-red-100 dark:bg-red-500/20 text-red-600' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:text-red-600 hover:bg-red-100 dark:hover:bg-red-500/20'}`}>
          <i className='bx bx-cut'></i>
        </button>
        <div className="absolute right-full mr-2 top-1/2 -translate-y-1/2 px-2 py-1 bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-300 text-xs rounded shadow-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
          {isCutMode ? 'Done cutting' : 'Cut links'}
        </div>
      </div>

      {/* Undo button */}
      <div className="relative group">
        <button
          type='button'
          onClick={undo}
          disabled={!canUndo}
          className='flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800 text-lg text-gray-600 dark:text-gray-300 transition-colors ease-in cursor-pointer hover:text-orange-600 hover:bg-orange-100 dark:hover:bg-orange-500/20 disabled:cursor-default disabled:opacity-40 disabled:hover:bg-gray-100 dark:disabled:hover:bg-gray-800 disabled:hover:text-gray-600 dark:disabled:hover:text-gray-300'
        >
          <i className='bx bx-undo'></i>
        </button>
        <div className="absolute right-full mr-2 top-1/2 -translate-y-1/2 px-2 py-1 bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-300 text-xs rounded shadow-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
          Undo
        </div>
      </div>

      {/* Save System button */}
      <div className="relative group">
        <button
          type='button'
          onClick={onSave}
          disabled={saveState === 'saving'}
          className={`flex h-9 w-9 items-center justify-center rounded-full text-lg transition-colors ease-in cursor-pointer ${SAVE_LOOK[saveState].style}`}
        >
          <i className={`bx ${SAVE_LOOK[saveState].icon}`}></i>
        </button>
        <div className="absolute right-full mr-2 top-1/2 -translate-y-1/2 px-2 py-1 bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-300 text-xs rounded shadow-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
          {SAVE_LOOK[saveState].label}
        </div>
      </div>

      {/* Light / dark switch for the whole app */}
      <div className="relative group">
        <button
          type='button'
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className='flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800 text-lg text-gray-600 dark:text-gray-300 transition-colors ease-in cursor-pointer hover:text-yellow-600 dark:hover:text-yellow-300 hover:bg-yellow-100 dark:hover:bg-yellow-500/20'
        >
          <i className={`bx ${theme === 'dark' ? 'bx-sun' : 'bx-moon'}`}></i>
        </button>
        <div className="absolute right-full mr-2 top-1/2 -translate-y-1/2 px-2 py-1 bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-300 text-xs rounded shadow-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
          {theme === 'dark' ? 'Light mode' : 'Dark mode'}
        </div>
      </div>
    </div>
  )
}
