'use client'

import type { Board, ExpenseFlow, ExpenseGroupFlow, SavingFlow } from '@/lib/flow/types'
import type { Solution } from '@/lib/flow/results'
import { incomeShares } from '@/lib/flow/stats'
import { expenseSize, groupSize, savingSize } from '@/lib/flow/geometry'
import { INCOME_FLOW_SIZE, PLACEMENT_GAP } from '@/lib/flow/constants'
import IncomeFlowCard from '../income-card/IncomeFlowCard'
import ExpenseCard from '../expense-card/ExpenseCard'
import ExpenseGroupCard from '../expense-card/ExpenseGroupCard'
import SavingsFlowCard from '../savings-card/SavingsCard'

// A suggested edit on the grid, for the solution open on the Results tab: the
// card it would change is dimmed, and a copy with the change sits beside it,
// marked "Suggested". Rendered inside the grid layer. The copy is the card as it
// is on the board with the solution applied (`solution.apply`, from
// src/lib/flow/results.ts), so it shows the real figures.

// The card a solution would edit, with its size, or null if it's no longer on the board.
export function suggestionTarget(board: Board, solution: Solution) {
  const card =
    solution.target === 'saving' ? board.savingFlows.find(c => c.id === solution.ghostId)
    : solution.target === 'expense' ? board.expenseFlows.find(c => c.id === solution.ghostId)
    : solution.target === 'group' ? board.expenseGroups.find(c => c.id === solution.ghostId)
    : board.incomeFlows.find(c => c.id === solution.ghostId)
  if (!card) return null
  const size =
    solution.target === 'saving' ? savingSize(card as SavingFlow)
    : solution.target === 'expense' ? expenseSize(card as ExpenseFlow)
    : solution.target === 'group' ? groupSize(card as ExpenseGroupFlow)
    : INCOME_FLOW_SIZE
  return { card, size }
}

export default function SuggestedEdit({ board, solution, monthlyIncome, incomeName }: {
  board: Board
  solution: Solution
  monthlyIncome: number
  incomeName: (id: string | null) => string | null
}) {
  const target = suggestionTarget(board, solution)
  if (!target) return null
  const { card, size } = target
  // the same card once the solution is applied
  const projected = solution.apply(board)

  return (
    <>
      {/* the original, dimmed */}
      <div
        className='absolute z-10 rounded-xl bg-white/70 dark:bg-gray-900/70 pointer-events-none'
        style={{ left: card.position.x, top: card.position.y, width: size.width, height: size.height }}
      />

      {/* an arrow across the gap, then the suggested copy */}
      <div
        className='absolute z-10 flex items-center justify-center pointer-events-none'
        style={{ left: card.position.x + size.width, top: card.position.y + size.height / 2 - 24, width: PLACEMENT_GAP, height: 48 }}
      >
        <i className='bx bx-right-arrow-alt text-5xl text-green-500'></i>
      </div>
      <div
        key={solution.id}
        className='absolute z-10 pointer-events-none'
        style={{ left: card.position.x + size.width + PLACEMENT_GAP, top: card.position.y, width: size.width, height: size.height }}
      >
        <span className='absolute -top-12 left-0 rounded-full bg-green-500 px-4 py-1.5 text-xl font-jetbrains-mono text-white'>Suggested</span>
        <div className='h-full w-full rounded-xl ring-4 ring-green-500 shadow-[0_0_32px_6px_rgba(34,197,94,0.3)]'>
          {solution.target === 'saving' && (() => {
            const c = projected.savingFlows.find(x => x.id === solution.ghostId)
            return c && (
              <SavingsFlowCard
                name={c.name}
                purpose={c.purpose}
                amount={c.amount}
                frequency={c.frequency}
                goal={c.goal}
                compact={c.compact}
                fundedBy={incomeName(c.fundedBy)}
                monthlyIncome={monthlyIncome}
              />
            )
          })()}
          {solution.target === 'expense' && (() => {
            const c = projected.expenseFlows.find(x => x.id === solution.ghostId)
            return c && (
              <ExpenseCard
                name={c.name}
                amount={c.amount}
                frequency={c.frequency}
                category={c.category ?? 'Other'}
                compact={c.compact}
                paidBy={incomeName(c.paidBy)}
                monthlyIncome={monthlyIncome}
              />
            )
          })()}
          {solution.target === 'group' && (() => {
            const c = projected.expenseGroups.find(x => x.id === solution.ghostId)
            return c && (
              <ExpenseGroupCard
                name={c.name}
                category={c.category}
                items={c.items}
                compact={c.compact}
                paidBy={incomeName(c.paidBy)}
                monthlyIncome={monthlyIncome}
              />
            )
          })()}
          {solution.target === 'income' && (() => {
            // the funnel of the board with this income raised, and what it gains
            const c = projected.incomeFlows.find(x => x.id === solution.ghostId)
            const shares = incomeShares(projected, solution.ghostId)
            return c && (
              <IncomeFlowCard
                source={c.source}
                payAmount={c.payAmount}
                frequency={c.frequency}
                shaped={shares !== null}
                shares={shares ?? undefined}
                compareShares={incomeShares(board, solution.ghostId) ?? undefined}
              />
            )
          })()}
        </div>
      </div>
    </>
  )
}
