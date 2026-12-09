'use client'

import { PAY_FREQUENCIES } from '@/lib/flow/money'
import type { IncomeFlow } from '@/lib/flow/types'

// Command Center: the income questions. Each answer is mirrored live on the card.

interface IncomeFormProps {
  editingIncome: IncomeFlow
  incomeBeforeEdit: IncomeFlow | null
  incomeSuccess: boolean
  updateEditingIncome: (patch: Partial<IncomeFlow>) => void
  cancelIncome: () => void
  confirmIncome: () => void
  incomeAmountText: string
  setIncomeAmountText: (text: string) => void
}

export default function IncomeForm({ editingIncome, incomeBeforeEdit, incomeSuccess, updateEditingIncome, cancelIncome, confirmIncome, incomeAmountText, setIncomeAmountText }: IncomeFormProps) {
  return (
    // Command Center - income questions; each answer is mirrored on the card
    <div data-no-drag className="relative flex h-[420px] flex-col gap-5 bg-white dark:bg-gray-900 rounded-lg shadow-md px-6 py-6 cursor-default">
      <div>
        <p className="text-xs font-outfit text-green-600">Income</p>
        <p className="text-sm font-outfit text-black dark:text-gray-200">{incomeBeforeEdit ? 'Edit this income' : 'Tell us about this income'}</p>
      </div>

      <label className="flex flex-col gap-1.5">
        <span className="text-xs font-jetbrains-mono font-extralight text-gray-400 dark:text-gray-500">Where does it come from?</span>
        <input
          autoFocus
          value={editingIncome.source}
          maxLength={40}
          disabled={incomeSuccess}
          onChange={e => updateEditingIncome({ source: e.target.value })}
          onKeyDown={e => { if (e.key === 'Escape' && !incomeSuccess) cancelIncome(); }}
          placeholder="e.g. Northwind Co."
          className="w-full border-b border-gray-200 dark:border-gray-800 bg-transparent pb-1.5 text-base font-outfit text-black dark:text-gray-200 placeholder:text-gray-300 dark:placeholder:text-gray-600 outline-none focus:border-black dark:focus:border-gray-200 transition-colors"
        />
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-xs font-jetbrains-mono font-extralight text-gray-400 dark:text-gray-500">How much is each paycheck?</span>
        <div className="flex items-baseline gap-1 border-b border-gray-200 dark:border-gray-800 pb-1.5 focus-within:border-black dark:focus-within:border-gray-200 transition-colors">
          <span className="font-sans-flex text-base text-gray-400 dark:text-gray-500">$</span>
          <input
            inputMode="decimal"
            value={incomeAmountText}
            disabled={incomeSuccess}
            onChange={e => {
              const text = e.target.value.replace(/[^0-9.]/g, '');
              setIncomeAmountText(text);
              updateEditingIncome({ payAmount: parseFloat(text) || 0 });
            }}
            onKeyDown={e => {
              if (e.key === 'Enter') confirmIncome();
              if (e.key === 'Escape' && !incomeSuccess) cancelIncome();
            }}
            placeholder="0.00"
            className="w-full bg-transparent font-sans-flex text-base text-black dark:text-gray-200 placeholder:text-gray-300 dark:placeholder:text-gray-600 outline-none"
          />
        </div>
      </label>

      <div className="flex flex-col gap-2">
        <span className="text-xs font-jetbrains-mono font-extralight text-gray-400 dark:text-gray-500">How often are you paid?</span>
        <div className="grid grid-cols-2 gap-2">
          {PAY_FREQUENCIES.map(f => (
            <button
              key={f.id}
              type="button"
              disabled={incomeSuccess}
              onClick={() => updateEditingIncome({ frequency: f.id })}
              className={`rounded-full px-3 py-1.5 text-xs font-jetbrains-mono transition-colors cursor-pointer ${
                editingIncome.frequency === f.id ? 'bg-black dark:bg-gray-200 dark:text-black text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-auto flex items-center justify-end gap-2">
        {!incomeSuccess && (
          <button
            type="button"
            onClick={cancelIncome}
            className="rounded-full px-4 py-1.5 text-xs font-jetbrains-mono text-gray-500 dark:text-gray-400 transition-colors hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-black dark:hover:text-gray-200 cursor-pointer"
          >
            Cancel
          </button>
        )}
        <button
          type="button"
          onClick={confirmIncome}
          className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-jetbrains-mono text-white transition-all duration-300 cursor-pointer ${
            incomeSuccess ? 'bg-green-500 scale-105 shadow-[0_0_14px_3px_rgba(34,197,94,0.45)]' : 'bg-black dark:bg-gray-200 dark:text-black hover:bg-gray-800 dark:hover:bg-white'
          }`}
        >
          {incomeSuccess ? (<><i className="bx bx-check text-sm"></i>{incomeBeforeEdit ? 'Changes saved' : 'Income added'}</>) : 'Done'}
        </button>
      </div>
    </div>
  )
}
