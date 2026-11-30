'use client'

import Goldie from '@/components/app/Goldie'

// Command Center before there's anything to do: Goldie and a starting message.

interface CommandCenterIdleProps {
  hasSystem: boolean
}

export default function CommandCenterIdle({ hasSystem }: CommandCenterIdleProps) {
  return (
    // Command Center - default (empty) look: Goldie small in the center
    // with a starting message under her
    <div className="relative flex h-[420px] flex-col items-center justify-center gap-4 bg-white rounded-lg shadow-md px-8 text-center">
      <div data-no-drag>
        <Goldie size={28} />
      </div>
      <div>
        <p className="text-sm font-outfit text-black">Let&apos;s get your system started</p>
        <p className="mt-1 text-xs font-jetbrains-mono font-extralight text-gray-400 leading-relaxed">
          {hasSystem
            ? 'Press + to add income, expenses and savings to your system.'
            : 'Press + to create your first system.'}
        </p>
      </div>
    </div>
  )
}
