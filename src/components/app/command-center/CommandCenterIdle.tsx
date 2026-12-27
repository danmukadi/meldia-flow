'use client'

import Sterling from '@/components/app/Sterling'

// Command Center before there's anything to do: Sterling and a starting message.

interface CommandCenterIdleProps {
  hasSystem: boolean
}

export default function CommandCenterIdle({ hasSystem }: CommandCenterIdleProps) {
  return (
    // Command Center - default (empty) look: Sterling small in the center
    // with a starting message under him
    <div className="relative flex h-[420px] flex-col items-center justify-center gap-4 bg-white dark:bg-gray-900 rounded-lg shadow-md px-8 text-center">
      <div data-no-drag>
        {/* asleep until there's a system, as in the sidebar */}
        <Sterling key={hasSystem ? 'awake' : 'asleep'} size={28} arrive={hasSystem ? undefined : 'sleep'} />
      </div>
      <div>
        <p className="text-sm font-outfit text-black dark:text-gray-200">Let&apos;s get your system started</p>
        <p className="mt-1 text-xs font-jetbrains-mono font-extralight text-gray-400 dark:text-gray-500 leading-relaxed">
          {hasSystem
            ? 'Press + to add income, expenses and savings to your system.'
            : 'Press + to create your first system.'}
        </p>
      </div>
    </div>
  )
}
