'use client'

// Command Center: after picking Expense - one expense, or a group of them?

interface ExpenseKindPickerProps {
  startSingleExpense: () => void
  startExpenseGroup: () => void
  groupLocked: boolean // a guest can't add groups of expenses: the option gets a lock
  setIsPickingExpenseKind: (picking: boolean) => void
}

export default function ExpenseKindPicker({ startSingleExpense, startExpenseGroup, groupLocked, setIsPickingExpenseKind }: ExpenseKindPickerProps) {
  return (
    // Command Center - Expense was picked: one expense, or a group of them?
    <div data-no-drag className="relative flex h-[420px] flex-col gap-4 bg-white rounded-lg shadow-md px-6 py-6 cursor-default">
      <div>
        <p className="text-xs font-outfit text-red-500">Expense</p>
        <p className="text-sm font-outfit text-black">One expense, or a group?</p>
      </div>
      {[
        { label: 'Single expense', note: 'One cost with its own card, like rent or a car payment.', icon: 'bx-receipt', onPick: startSingleExpense, locked: false },
        { label: 'Group of expenses', note: 'Lots of small costs in one card, like subscriptions or memberships.', icon: 'bx-list-ul', onPick: startExpenseGroup, locked: groupLocked },
      ].map(option => (
        <button
          key={option.label}
          type="button"
          onClick={option.onPick}
          title={option.locked ? 'Sign up to add groups of expenses' : undefined}
          className="flex items-start gap-3 rounded-lg border border-dashed border-gray-300 p-4 text-left transition-colors hover:border-red-400 hover:bg-red-50 cursor-pointer"
        >
          <i className={`bx ${option.icon} mt-0.5 text-xl text-red-500`}></i>
          <span>
            <span className="block text-sm font-outfit text-black">{option.label}</span>
            <span className="block text-xs font-jetbrains-mono font-extralight text-gray-500 leading-relaxed">{option.note}</span>
          </span>
          {option.locked && <i className="bx bx-lock-alt ml-auto mt-0.5 text-lg text-gray-400"></i>}
        </button>
      ))}
      <button
        type="button"
        onClick={() => setIsPickingExpenseKind(false)}
        className="mt-auto flex items-center gap-1 self-start rounded-full px-2 py-1 text-xs font-jetbrains-mono text-gray-500 transition-colors hover:bg-gray-100 hover:text-black cursor-pointer"
      >
        <i className="bx bx-chevron-left text-base"></i>
        Back
      </button>
    </div>
  )
}
