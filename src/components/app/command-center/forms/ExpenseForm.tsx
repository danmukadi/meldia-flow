'use client'

import { EXPENSE_CATEGORIES, type ExpenseFlow, type IncomeFlow } from '@/lib/flow/types'

// Command Center: the single expense questions. Each answer is mirrored live on the card.

interface ExpenseFormProps {
  editingExpense: ExpenseFlow
  expenseBeforeEdit: ExpenseFlow | null
  expenseSuccess: boolean
  updateEditingExpense: (patch: Partial<ExpenseFlow>) => void
  cancelExpense: () => void
  confirmExpense: () => void
  expenseAmountText: string
  setExpenseAmountText: (text: string) => void
  incomeFlows: IncomeFlow[]
}

export default function ExpenseForm({ editingExpense, expenseBeforeEdit, expenseSuccess, updateEditingExpense, cancelExpense, confirmExpense, expenseAmountText, setExpenseAmountText, incomeFlows }: ExpenseFormProps) {
  return (
    // Command Center - expense questions; each answer is mirrored on the card.
    // Grows taller than the usual 420px when it needs to.
    <div data-no-drag className="relative flex min-h-[420px] flex-col gap-4 bg-white dark:bg-gray-900 rounded-lg shadow-md px-6 py-6 cursor-default">
      <div>
        <p className="text-xs font-outfit text-red-500">Expense</p>
        <p className="text-sm font-outfit text-black dark:text-gray-200">{expenseBeforeEdit ? 'Edit this expense' : 'Tell us about this expense'}</p>
      </div>

      <label className="flex flex-col gap-1.5">
        <span className="text-xs font-jetbrains-mono font-extralight text-gray-400 dark:text-gray-500">What is it?</span>
        <input
          autoFocus
          value={editingExpense.name}
          maxLength={40}
          disabled={expenseSuccess}
          onChange={e => updateEditingExpense({ name: e.target.value })}
          onKeyDown={e => { if (e.key === 'Escape' && !expenseSuccess) cancelExpense(); }}
          placeholder="e.g. Rent"
          className="w-full border-b border-gray-200 dark:border-gray-800 bg-transparent pb-1.5 text-base font-outfit text-black dark:text-gray-200 placeholder:text-gray-300 dark:placeholder:text-gray-600 outline-none focus:border-black dark:focus:border-gray-200 transition-colors"
        />
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-xs font-jetbrains-mono font-extralight text-gray-400 dark:text-gray-500">How much is each payment?</span>
        <div className="flex items-baseline gap-1 border-b border-gray-200 dark:border-gray-800 pb-1.5 focus-within:border-black dark:focus-within:border-gray-200 transition-colors">
          <span className="font-sans-flex text-base text-gray-400 dark:text-gray-500">$</span>
          <input
            inputMode="decimal"
            value={expenseAmountText}
            disabled={expenseSuccess}
            onChange={e => {
              const text = e.target.value.replace(/[^0-9.]/g, '');
              setExpenseAmountText(text);
              updateEditingExpense({ amount: parseFloat(text) || 0 });
            }}
            onKeyDown={e => {
              if (e.key === 'Enter') confirmExpense();
              if (e.key === 'Escape' && !expenseSuccess) cancelExpense();
            }}
            placeholder="0.00"
            className="w-full bg-transparent font-sans-flex text-base text-black dark:text-gray-200 placeholder:text-gray-300 dark:placeholder:text-gray-600 outline-none"
          />
        </div>
      </label>

      <div className="flex flex-col gap-2">
        <span className="text-xs font-jetbrains-mono font-extralight text-gray-400 dark:text-gray-500">How often?</span>
        <div className="grid grid-cols-2 gap-2">
          {(['monthly', 'yearly'] as const).map(f => (
            <button
              key={f}
              type="button"
              disabled={expenseSuccess}
              onClick={() => updateEditingExpense({ frequency: f })}
              className={`rounded-full px-3 py-1.5 text-xs font-jetbrains-mono transition-colors cursor-pointer ${
                editingExpense.frequency === f ? 'bg-black dark:bg-gray-200 dark:text-black text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
            >
              {f === 'monthly' ? 'Monthly' : 'Yearly'}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-xs font-jetbrains-mono font-extralight text-gray-400 dark:text-gray-500">What kind of expense?</span>
        <div className="flex flex-wrap gap-1.5">
          {EXPENSE_CATEGORIES.map(cat => (
            <button
              key={cat}
              type="button"
              disabled={expenseSuccess}
              onClick={() => updateEditingExpense({ category: cat })}
              className={`rounded-full px-2.5 py-1 text-xs font-jetbrains-mono transition-colors cursor-pointer ${
                (editingExpense.category ?? 'Other') === cat ? 'bg-black dark:bg-gray-200 dark:text-black text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Paid by: optional, only when there's an income to pick */}
      {incomeFlows.length > 0 && (
        <div className="flex flex-col gap-2">
          <span className="text-xs font-jetbrains-mono font-extralight text-gray-400 dark:text-gray-500">Paid by <span className="text-gray-300 dark:text-gray-600">(optional)</span></span>
          <div className="flex flex-wrap gap-2">
            {[...incomeFlows.map(i => ({ id: i.id as string | null, label: i.source || 'Income' })), { id: null, label: 'General income' }].map(o => (
              <button
                key={o.id ?? 'none'}
                type="button"
                disabled={expenseSuccess}
                onClick={() => updateEditingExpense({ paidBy: o.id })}
                className={`max-w-full truncate rounded-full px-3 py-1.5 text-xs font-jetbrains-mono transition-colors cursor-pointer ${
                  editingExpense.paidBy === o.id ? 'bg-black dark:bg-gray-200 dark:text-black text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                }`}
              >
                {o.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="mt-auto flex items-center justify-end gap-2">
        {!expenseSuccess && (
          <button
            type="button"
            onClick={cancelExpense}
            className="rounded-full px-4 py-1.5 text-xs font-jetbrains-mono text-gray-500 dark:text-gray-400 transition-colors hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-black dark:hover:text-gray-200 cursor-pointer"
          >
            Cancel
          </button>
        )}
        <button
          type="button"
          onClick={confirmExpense}
          className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-jetbrains-mono text-white transition-all duration-300 cursor-pointer ${
            expenseSuccess ? 'bg-green-500 scale-105 shadow-[0_0_14px_3px_rgba(34,197,94,0.45)]' : 'bg-black dark:bg-gray-200 dark:text-black hover:bg-gray-800 dark:hover:bg-white'
          }`}
        >
          {expenseSuccess ? (<><i className="bx bx-check text-sm"></i>{expenseBeforeEdit ? 'Changes saved' : 'Expense added'}</>) : 'Done'}
        </button>
      </div>
    </div>
  )
}
