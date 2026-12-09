'use client'

import { SAVINGS_FREQUENCIES } from '@/lib/flow/money'
import { SAVINGS_PURPOSES, type IncomeFlow, type SavingFlow } from '@/lib/flow/types'

// Command Center: the savings questions. Each answer is mirrored live on the card.

interface SavingsFormProps {
  editingSaving: SavingFlow
  savingBeforeEdit: SavingFlow | null
  savingSuccess: boolean
  updateEditingSaving: (patch: Partial<SavingFlow>) => void
  cancelSaving: () => void
  confirmSaving: () => void
  savingAmountText: string
  setSavingAmountText: (text: string) => void
  savingGoalText: string
  setSavingGoalText: (text: string) => void
  incomeFlows: IncomeFlow[]
}

export default function SavingsForm({ editingSaving, savingBeforeEdit, savingSuccess, updateEditingSaving, cancelSaving, confirmSaving, savingAmountText, setSavingAmountText, savingGoalText, setSavingGoalText, incomeFlows }: SavingsFormProps) {
  return (
    // Command Center - savings questions; each answer is mirrored on the
    // card. Grows taller than the usual 420px when it needs to.
    <div data-no-drag className="relative flex min-h-[420px] flex-col gap-4 bg-white dark:bg-gray-900 rounded-lg shadow-md px-6 py-6 cursor-default">
      <div>
        <p className="text-xs font-outfit text-blue">Saving</p>
        <p className="text-sm font-outfit text-black dark:text-gray-200">{savingBeforeEdit ? 'Edit this saving' : 'Tell us about this saving'}</p>
      </div>

      <label className="flex flex-col gap-1.5">
        <span className="text-xs font-jetbrains-mono font-extralight text-gray-400 dark:text-gray-500">What is it?</span>
        <input
          autoFocus
          value={editingSaving.name}
          maxLength={40}
          disabled={savingSuccess}
          onChange={e => updateEditingSaving({ name: e.target.value })}
          onKeyDown={e => { if (e.key === 'Escape' && !savingSuccess) cancelSaving(); }}
          placeholder="e.g. Emergency fund"
          className="w-full border-b border-gray-200 dark:border-gray-800 bg-transparent pb-1.5 text-base font-outfit text-black dark:text-gray-200 placeholder:text-gray-300 dark:placeholder:text-gray-600 outline-none focus:border-black dark:focus:border-gray-200 transition-colors"
        />
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-xs font-jetbrains-mono font-extralight text-gray-400 dark:text-gray-500">How much do you put in each time?</span>
        <div className="flex items-baseline gap-1 border-b border-gray-200 dark:border-gray-800 pb-1.5 focus-within:border-black dark:focus-within:border-gray-200 transition-colors">
          <span className="font-sans-flex text-base text-gray-400 dark:text-gray-500">$</span>
          <input
            inputMode="decimal"
            value={savingAmountText}
            disabled={savingSuccess}
            onChange={e => {
              const text = e.target.value.replace(/[^0-9.]/g, '');
              setSavingAmountText(text);
              updateEditingSaving({ amount: parseFloat(text) || 0 });
            }}
            onKeyDown={e => {
              if (e.key === 'Enter') confirmSaving();
              if (e.key === 'Escape' && !savingSuccess) cancelSaving();
            }}
            placeholder="0.00"
            className="w-full bg-transparent font-sans-flex text-base text-black dark:text-gray-200 placeholder:text-gray-300 dark:placeholder:text-gray-600 outline-none"
          />
        </div>
      </label>

      <div className="flex flex-col gap-2">
        <span className="text-xs font-jetbrains-mono font-extralight text-gray-400 dark:text-gray-500">How often?</span>
        <div className="grid grid-cols-2 gap-2">
          {SAVINGS_FREQUENCIES.map(f => (
            <button
              key={f.id}
              type="button"
              disabled={savingSuccess}
              onClick={() => updateEditingSaving({ frequency: f.id })}
              className={`rounded-full px-3 py-1.5 text-xs font-jetbrains-mono transition-colors cursor-pointer ${
                editingSaving.frequency === f.id ? 'bg-black dark:bg-gray-200 dark:text-black text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-xs font-jetbrains-mono font-extralight text-gray-400 dark:text-gray-500">What&apos;s it for?</span>
        <div className="flex flex-wrap gap-1.5">
          {SAVINGS_PURPOSES.map(p => (
            <button
              key={p}
              type="button"
              disabled={savingSuccess}
              onClick={() => updateEditingSaving({ purpose: p })}
              className={`rounded-full px-2.5 py-1 text-xs font-jetbrains-mono transition-colors cursor-pointer ${
                editingSaving.purpose === p ? 'bg-black dark:bg-gray-200 dark:text-black text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <label className="flex flex-col gap-1.5">
        <span className="text-xs font-jetbrains-mono font-extralight text-gray-400 dark:text-gray-500">Goal amount <span className="text-gray-300 dark:text-gray-600">(optional)</span></span>
        <div className="flex items-baseline gap-1 border-b border-gray-200 dark:border-gray-800 pb-1.5 focus-within:border-black dark:focus-within:border-gray-200 transition-colors">
          <span className="font-sans-flex text-base text-gray-400 dark:text-gray-500">$</span>
          <input
            inputMode="decimal"
            value={savingGoalText}
            disabled={savingSuccess}
            onChange={e => {
              const text = e.target.value.replace(/[^0-9.]/g, '');
              setSavingGoalText(text);
              updateEditingSaving({ goal: parseFloat(text) || null });
            }}
            onKeyDown={e => {
              if (e.key === 'Enter') confirmSaving();
              if (e.key === 'Escape' && !savingSuccess) cancelSaving();
            }}
            placeholder="No goal"
            className="w-full bg-transparent font-sans-flex text-base text-black dark:text-gray-200 placeholder:text-gray-300 dark:placeholder:text-gray-600 outline-none"
          />
        </div>
      </label>

      {/* Funded by: optional, only when there's an income to pick */}
      {incomeFlows.length > 0 && (
        <div className="flex flex-col gap-2">
          <span className="text-xs font-jetbrains-mono font-extralight text-gray-400 dark:text-gray-500">Funded by <span className="text-gray-300 dark:text-gray-600">(optional)</span></span>
          <div className="flex flex-wrap gap-2">
            {[...incomeFlows.map(i => ({ id: i.id as string | null, label: i.source || 'Income' })), { id: null, label: 'General income' }].map(o => (
              <button
                key={o.id ?? 'none'}
                type="button"
                disabled={savingSuccess}
                onClick={() => updateEditingSaving({ fundedBy: o.id })}
                className={`max-w-full truncate rounded-full px-3 py-1.5 text-xs font-jetbrains-mono transition-colors cursor-pointer ${
                  editingSaving.fundedBy === o.id ? 'bg-black dark:bg-gray-200 dark:text-black text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                }`}
              >
                {o.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="mt-auto flex items-center justify-end gap-2">
        {!savingSuccess && (
          <button
            type="button"
            onClick={cancelSaving}
            className="rounded-full px-4 py-1.5 text-xs font-jetbrains-mono text-gray-500 dark:text-gray-400 transition-colors hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-black dark:hover:text-gray-200 cursor-pointer"
          >
            Cancel
          </button>
        )}
        <button
          type="button"
          onClick={confirmSaving}
          className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-jetbrains-mono text-white transition-all duration-300 cursor-pointer ${
            savingSuccess ? 'bg-green-500 scale-105 shadow-[0_0_14px_3px_rgba(34,197,94,0.45)]' : 'bg-black dark:bg-gray-200 dark:text-black hover:bg-gray-800 dark:hover:bg-white'
          }`}
        >
          {savingSuccess ? (<><i className="bx bx-check text-sm"></i>{savingBeforeEdit ? 'Changes saved' : 'Saving added'}</>) : 'Done'}
        </button>
      </div>
    </div>
  )
}
