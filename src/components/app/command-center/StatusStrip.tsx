'use client'

import CheckerLoader from '@/components/app/CheckerLoader'
import type { Point } from '@/lib/flow/types'

// The gray strip peeking above the Command Center: 8-bit loader, status
// (Ready / Thinking... / Analyzing...), pinging dot, label, and reset position.

interface StatusStripProps {
  runState: 'idle' | 'analyzing' | 'done'
  isCreating: boolean
  commandCenter: { position: Point | null; reset: () => void }
}

export default function StatusStrip({ runState, isCreating, commandCenter }: StatusStripProps) {
  return (
    <div className="absolute inset-x-0 -top-10 h-20 rounded-lg bg-gray-100 dark:bg-gray-800 shadow-sm">
      {/* Status row in the visible (top 40px) strip */}
      <div className="flex h-10 items-center gap-2 px-4 text-xs font-jetbrains-mono">
        {/* While adding (+ is on): plus-shaped loader, "Thinking...", gold dot, "Creation" */}
        <CheckerLoader mode={runState === 'analyzing' ? 'diamond' : isCreating ? 'plus' : 'snake'} />
        <span className="ml-1 text-gray-400 dark:text-gray-500">{runState === 'analyzing' ? 'Analyzing...' : isCreating ? 'Thinking...' : 'Ready'}</span>
        <span className="relative flex h-1.5 w-1.5">
          <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 ${isCreating ? 'bg-mygold' : 'bg-black dark:bg-gray-200 dark:text-black'}`} />
          <span className={`relative inline-flex h-1.5 w-1.5 rounded-full ${isCreating ? 'bg-mygold' : 'bg-black dark:bg-gray-200 dark:text-black'}`} />
        </span>
        <span className="text-black dark:text-gray-200">{isCreating ? 'Creation' : 'Command Center'}</span>
        {/* Return the Command Center to its default spot (top right) */}
        <button
          type="button"
          title="Reset position"
          onClick={commandCenter.reset}
          disabled={!commandCenter.position}
          className="ml-auto flex h-6 w-6 items-center justify-center rounded-full text-gray-500 dark:text-gray-400 transition-colors hover:bg-gray-200 dark:hover:bg-gray-700 hover:text-black dark:hover:text-gray-200 cursor-pointer disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-gray-500 dark:disabled:hover:text-gray-400"
        >
          <i className="bx bx-reset text-sm"></i>
        </button>
      </div>
    </div>
  )
}
