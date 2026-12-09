'use client'

import { useEffect, useState } from 'react'

// Edit + Delete buttons for the expense card's top-right corner: boxicons in
// dashed circles, same style as the income card's buttons. Delete needs two
// clicks (the first arms it, solid red, for 3 seconds).
const CIRCLE_BUTTON = 'group flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-dashed border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 transition-colors hover:border-gray-500 dark:hover:border-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 disabled:cursor-not-allowed disabled:hover:border-gray-300 dark:disabled:hover:border-gray-700 disabled:hover:bg-white dark:disabled:hover:bg-gray-900'
const CIRCLE_ICON = 'text-lg text-gray-500 dark:text-gray-400 transition-colors group-hover:text-gray-900 dark:group-hover:text-gray-100'

export default function CardButtons({
  onEdit,
  onDelete,
  disabled = false,
  vertical = false,
}: {
  onEdit?: () => void
  onDelete?: () => void
  disabled?: boolean
  vertical?: boolean // stack top to bottom instead of side by side
}) {
  const [deleteArmed, setDeleteArmed] = useState(false)
  useEffect(() => {
    if (!deleteArmed) return
    const timer = setTimeout(() => setDeleteArmed(false), 3000)
    return () => clearTimeout(timer)
  }, [deleteArmed])

  return (
    <div className={`flex gap-2 transition-opacity ${vertical ? 'flex-col' : ''} ${disabled ? 'opacity-40' : ''}`}>
      <button type='button' aria-label='Edit' title='Edit' disabled={disabled} onClick={() => onEdit?.()} className={CIRCLE_BUTTON}>
        <i className={`bx bx-edit-alt ${CIRCLE_ICON}`}></i>
      </button>
      <button
        type='button'
        aria-label={deleteArmed ? 'Click again to delete' : 'Delete'}
        title={deleteArmed ? 'Click again to delete' : 'Delete'}
        disabled={disabled}
        onClick={() => {
          if (deleteArmed) {
            setDeleteArmed(false)
            onDelete?.()
          } else setDeleteArmed(true)
        }}
        className={`group flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-dashed transition-colors disabled:cursor-not-allowed disabled:hover:border-gray-300 dark:disabled:hover:border-gray-700 disabled:hover:bg-white dark:disabled:hover:bg-gray-900 ${
          deleteArmed ? 'border-red-500 bg-red-500' : 'border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 hover:border-red-500 hover:bg-red-50'
        }`}
      >
        <i className={`bx bx-trash text-lg transition-colors ${deleteArmed ? 'text-white' : 'text-gray-500 dark:text-gray-400 group-hover:text-red-600'}`}></i>
      </button>
    </div>
  )
}
