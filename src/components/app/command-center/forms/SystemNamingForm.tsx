'use client'

// Command Center: naming a new system. The name is mirrored live on the Jumpstart Key.

interface SystemNamingFormProps {
  systemName: string
  setSystemName: (name: string) => void
  namingSuccess: boolean
  confirmNaming: () => void
  cancelNaming: () => void
}

export default function SystemNamingForm({ systemName, setSystemName, namingSuccess, confirmNaming, cancelNaming }: SystemNamingFormProps) {
  return (
    // Command Center - naming mode: type the new system's name; it's
    // mirrored live on the Jumpstart Key
    <div data-no-drag className="relative flex h-[420px] flex-col justify-center gap-4 bg-white dark:bg-gray-900 rounded-lg shadow-md px-6 cursor-default">
      <div>
        <p className="text-sm font-outfit text-black dark:text-gray-200">Name your system</p>
        <p className="mt-1 text-xs font-jetbrains-mono font-extralight text-gray-400 dark:text-gray-500 leading-relaxed">
          It updates on the key as you type.
        </p>
      </div>
      <input
        autoFocus
        value={systemName}
        maxLength={32}
        onChange={e => setSystemName(e.target.value)}
        disabled={namingSuccess}
        onKeyDown={e => {
          if (e.key === 'Enter') confirmNaming();
          if (e.key === 'Escape' && !namingSuccess) cancelNaming();
        }}
        placeholder="e.g. My Budget"
        className="w-full border-b border-gray-200 dark:border-gray-800 bg-transparent pb-2 text-xl font-outfit text-black dark:text-gray-200 placeholder:text-gray-300 dark:placeholder:text-gray-600 outline-none focus:border-black dark:focus:border-gray-200 transition-colors"
      />
      <div className="flex items-center justify-end gap-2">
        {/* Cancel: undo the system creation (removes the new key) */}
        {!namingSuccess && (
          <button
            type="button"
            onClick={cancelNaming}
            className="rounded-full px-4 py-1.5 text-xs font-jetbrains-mono text-gray-500 dark:text-gray-400 transition-colors hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-black dark:hover:text-gray-200 cursor-pointer"
          >
            Cancel
          </button>
        )}
        <button
          type="button"
          onClick={confirmNaming}
          className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-jetbrains-mono text-white transition-all duration-300 cursor-pointer ${
            namingSuccess
              ? 'bg-green-500 scale-105 shadow-[0_0_14px_3px_rgba(34,197,94,0.45)]'
              : 'bg-black dark:bg-gray-200 dark:text-black hover:bg-gray-800 dark:hover:bg-white'
          }`}
        >
          {namingSuccess ? (
            <>
              <i className="bx bx-check text-sm"></i>
              System created
            </>
          ) : (
            'Done'
          )}
        </button>
      </div>
    </div>
  )
}
