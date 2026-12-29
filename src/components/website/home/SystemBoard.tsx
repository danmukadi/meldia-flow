import ExpenseCard from '@/components/app/expense-card/ExpenseCard'
import ExpenseGroupCard from '@/components/app/expense-card/ExpenseGroupCard'
import IncomeFlowCard from '@/components/app/income-card/IncomeFlowCard'
import JumpstartKey from '@/components/app/JumpstartKey'
import SavingsCard from '@/components/app/savings-card/SavingsCard'
import { incomeShares } from '@/lib/flow/stats'
import type { System } from './systems'
import './simulation.css'

export type Part = 'all' | 'groups' | 'incomes' | 'decisions'

// One system (systems.ts) in the app's own cards, at their real size; whoever uses it scales it down. The middle column
// comes in first, then the sides. `part` picks out some of the cards and fades the rest.
export default function SystemBoard({ system: { board, links, found }, part = 'all' }: { system: System; part?: Part }) {
  const by = (id: string | null) => board.incomeFlows.find(p => p.id === id)?.source ?? null
  // the big ones people weigh up: the first bill (rent or mortgage) and the savings goals
  const big = new Set([board.expenseFlows[0]?.id, ...board.savingFlows.map(s => s.id)])
  const groups = new Set(board.expenseGroups.map(g => g.id))
  const lit = (id: string) => part === 'all' || (part === 'incomes' ? id.startsWith('pay') : part === 'groups' ? groups.has(id) : big.has(id))
  const spot = (id: string, at: { x: number; y: number }, wait: number) => ({
    className: `absolute transition-[opacity,scale] duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] starting:scale-95 starting:opacity-0 motion-reduce:transition-none ${lit(id) ? '' : 'opacity-25'}`,
    style: { left: at.x, top: at.y, transitionDelay: `${wait}ms` },
  })
  const key = board.jumpstartPos
  return (
    <>
      <svg aria-hidden className='absolute inset-0 h-full w-full overflow-visible' fill='none' strokeLinecap='round'>
        {links.map(l => (
          <g key={l.d} stroke={l.color} className='transition-opacity duration-500' opacity={lit(l.to) ? 1 : 0.2}>
            <path d={l.d} strokeWidth={4} className='transition-opacity delay-700 duration-500 starting:opacity-0 motion-reduce:transition-none' />
            <path d={l.d} strokeWidth={14} strokeDasharray='0 68' className='sim-money transition-opacity delay-1000 duration-500 starting:opacity-0' />
          </g>
        ))}
      </svg>
      {/* left out on a phone, which looks at the cards close up */}
      {key && <div className='absolute origin-top max-sm:hidden' style={{ left: key.x, top: key.y, scale: '1.35' }}><JumpstartKey systemName={board.systemName} connectedCount={board.connections.length} /></div>}
      {board.incomeFlows.map((c, i) => <div key={c.id} {...spot(c.id, c.position, 100 + i * 80)}><IncomeFlowCard source={c.source} payAmount={c.payAmount} frequency={c.frequency} shares={incomeShares(board, c.id) ?? undefined} /></div>)}
      {board.expenseFlows.map((c, i) => <div key={c.id} {...spot(c.id, c.position, 300 + i * 90)}><ExpenseCard name={c.name} amount={c.amount} category={c.category} paidBy={by(c.paidBy)} monthlyIncome={found.income} /></div>)}
      {board.expenseGroups.map((c, i) => <div key={c.id} {...spot(c.id, c.position, 380 + i * 90)}><ExpenseGroupCard name={c.name} category={c.category} items={c.items} paidBy={by(c.paidBy)} monthlyIncome={found.income} /></div>)}
      {board.savingFlows.map((c, i) => <div key={c.id} {...spot(c.id, c.position, 340 + i * 90)}><SavingsCard name={c.name} purpose={c.purpose} amount={c.amount} goal={c.goal} fundedBy={by(c.fundedBy)} monthlyIncome={found.income} /></div>)}
    </>
  )
}
