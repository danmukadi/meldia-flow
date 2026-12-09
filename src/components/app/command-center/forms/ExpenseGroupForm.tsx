'use client'

import { groupMonthlyTotal } from '@/lib/flow/stats'
import { EXPENSE_CATEGORIES, type ExpenseGroupFlow, type ExpenseGroupItem, type IncomeFlow } from '@/lib/flow/types'

// Command Center: the expense group questions - one basic line per expense.
// Mirrored live on the card.

interface ExpenseGroupFormProps {
  editingGroup: ExpenseGroupFlow
  groupBeforeEdit: ExpenseGroupFlow | null
  groupSuccess: boolean
  updateEditingGroup: (patch: Partial<ExpenseGroupFlow>) => void
  updateGroupItem: (index: number, patch: Partial<ExpenseGroupItem>) => void
  addGroupItem: () => void
  removeGroupItem: (index: number) => void
  cancelGroup: () => void
  confirmGroup: () => void
  groupAmountTexts: string[]
  setGroupAmountTexts: React.Dispatch<React.SetStateAction<string[]>>
  incomeFlows: IncomeFlow[]
}

export default function ExpenseGroupForm({ editingGroup, groupBeforeEdit, groupSuccess, updateEditingGroup, updateGroupItem, addGroupItem, removeGroupItem, cancelGroup, confirmGroup, groupAmountTexts, setGroupAmountTexts, incomeFlows }: ExpenseGroupFormProps) {
  return (
    // Command Center - expense group questions; mirrored live on the card.
    // One basic line per expense; grows taller when it needs to.
    <div data-no-drag className="relative flex min-h-[420px] flex-col gap-4 bg-white dark:bg-gray-900 rounded-lg shadow-md px-6 py-6 cursor-default">
      <div>
        <p className="text-xs font-outfit text-red-500">Expenses</p>
        <p className="text-sm font-outfit text-black dark:text-gray-200">{groupBeforeEdit ? 'Edit this group' : 'A group of expenses'}</p>
      </div>

      <label className="flex flex-col gap-1.5">
        <span className="text-xs font-jetbrains-mono font-extralight text-gray-400 dark:text-gray-500">What&apos;s the group called?</span>
        <input
          autoFocus
          value={editingGroup.name}
          maxLength={40}
          disabled={groupSuccess}
          onChange={e => updateEditingGroup({ name: e.target.value })}
          onKeyDown={e => { if (e.key === 'Escape' && !groupSuccess) cancelGroup(); }}
          placeholder="e.g. Subscriptions"
          className="w-full border-b border-gray-200 dark:border-gray-800 bg-transparent pb-1.5 text-base font-outfit text-black dark:text-gray-200 placeholder:text-gray-300 dark:placeholder:text-gray-600 outline-none focus:border-black dark:focus:border-gray-200 transition-colors"
        />
      </label>

      <div className="flex flex-col gap-2">
        <span className="text-xs font-jetbrains-mono font-extralight text-gray-400 dark:text-gray-500">What kind of expenses?</span>
        <div className="flex flex-wrap gap-1.5">
          {EXPENSE_CATEGORIES.map(cat => (
            <button
              key={cat}
              type="button"
              disabled={groupSuccess}
              onClick={() => updateEditingGroup({ category: cat })}
              className={`rounded-full px-2.5 py-1 text-xs font-jetbrains-mono transition-colors cursor-pointer ${
                editingGroup.category === cat ? 'bg-black dark:bg-gray-200 dark:text-black text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* One line per expense: name, amount, monthly/yearly, remove */}
      <div className="flex flex-col gap-2">
        <span className="text-xs font-jetbrains-mono font-extralight text-gray-400 dark:text-gray-500">The expenses</span>
        {editingGroup.items.map((item, i) => (
          <div key={i} className="flex items-center gap-2">
            <input
              value={item.name}
              maxLength={30}
              disabled={groupSuccess}
              onChange={e => updateGroupItem(i, { name: e.target.value })}
              onKeyDown={e => { if (e.key === 'Escape' && !groupSuccess) cancelGroup(); }}
              placeholder="Name"
              className="min-w-0 flex-1 border-b border-gray-200 dark:border-gray-800 bg-transparent pb-1 text-sm font-outfit text-black dark:text-gray-200 placeholder:text-gray-300 dark:placeholder:text-gray-600 outline-none focus:border-black dark:focus:border-gray-200 transition-colors"
            />
            <div className="flex w-20 items-baseline gap-0.5 border-b border-gray-200 dark:border-gray-800 pb-1 focus-within:border-black dark:focus-within:border-gray-200 transition-colors">
              <span className="font-sans-flex text-sm text-gray-400 dark:text-gray-500">$</span>
              <input
                inputMode="decimal"
                value={groupAmountTexts[i] ?? ''}
                disabled={groupSuccess}
                onChange={e => {
                  const text = e.target.value.replace(/[^0-9.]/g, '');
                  setGroupAmountTexts(prev => prev.map((t, j) => (j === i ? text : t)));
                  updateGroupItem(i, { amount: parseFloat(text) || 0 });
                }}
                onKeyDown={e => {
                  if (e.key === 'Enter') addGroupItem();
                  if (e.key === 'Escape' && !groupSuccess) cancelGroup();
                }}
                placeholder="0.00"
                className="w-full min-w-0 bg-transparent font-sans-flex text-sm text-black dark:text-gray-200 placeholder:text-gray-300 dark:placeholder:text-gray-600 outline-none"
              />
            </div>
            <button
              type="button"
              title="Switch between monthly and yearly"
              disabled={groupSuccess}
              onClick={() => updateGroupItem(i, { frequency: item.frequency === 'yearly' ? 'monthly' : 'yearly' })}
              className="w-8 shrink-0 rounded-full bg-gray-100 dark:bg-gray-800 py-1 text-[10px] font-jetbrains-mono text-gray-600 dark:text-gray-300 transition-colors hover:bg-gray-200 dark:hover:bg-gray-700 cursor-pointer"
            >
              {item.frequency === 'yearly' ? '/yr' : '/mo'}
            </button>
            <button
              type="button"
              title="Remove"
              disabled={groupSuccess || editingGroup.items.length === 1}
              onClick={() => removeGroupItem(i)}
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-gray-400 dark:text-gray-500 transition-colors hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-red-500 cursor-pointer disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-gray-400 dark:disabled:hover:text-gray-500"
            >
              <i className="bx bx-x text-base"></i>
            </button>
          </div>
        ))}
        <button
          type="button"
          disabled={groupSuccess}
          onClick={addGroupItem}
          className="flex items-center gap-1 self-start rounded-full px-2 py-1 text-xs font-jetbrains-mono text-gray-500 dark:text-gray-400 transition-colors hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-black dark:hover:text-gray-200 cursor-pointer"
        >
          <i className="bx bx-plus text-sm"></i>
          Add expense
        </button>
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
                disabled={groupSuccess}
                onClick={() => updateEditingGroup({ paidBy: o.id })}
                className={`max-w-full truncate rounded-full px-3 py-1.5 text-xs font-jetbrains-mono transition-colors cursor-pointer ${
                  editingGroup.paidBy === o.id ? 'bg-black dark:bg-gray-200 dark:text-black text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                }`}
              >
                {o.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="mt-auto flex items-center justify-between gap-2">
        <p className="text-xs font-jetbrains-mono font-extralight text-gray-400 dark:text-gray-500">
          Total <span className="font-sans-flex font-medium text-black dark:text-gray-200">
            {groupMonthlyTotal(editingGroup).toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
          </span> /mo
        </p>
        <div className="flex items-center gap-2">
          {!groupSuccess && (
            <button
              type="button"
              onClick={cancelGroup}
              className="rounded-full px-4 py-1.5 text-xs font-jetbrains-mono text-gray-500 dark:text-gray-400 transition-colors hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-black dark:hover:text-gray-200 cursor-pointer"
            >
              Cancel
            </button>
          )}
          <button
            type="button"
            onClick={confirmGroup}
            className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-jetbrains-mono text-white transition-all duration-300 cursor-pointer ${
              groupSuccess ? 'bg-green-500 scale-105 shadow-[0_0_14px_3px_rgba(34,197,94,0.45)]' : 'bg-black dark:bg-gray-200 dark:text-black hover:bg-gray-800 dark:hover:bg-white'
            }`}
          >
            {groupSuccess ? (<><i className="bx bx-check text-sm"></i>{groupBeforeEdit ? 'Changes saved' : 'Expenses added'}</>) : 'Done'}
          </button>
        </div>
      </div>
    </div>
  )
}
