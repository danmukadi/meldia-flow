import ExpenseCard from '@/components/app/expense-card/ExpenseCard'
import ExpenseGroupCard from '@/components/app/expense-card/ExpenseGroupCard'
import IncomeFlowCard from '@/components/app/income-card/IncomeFlowCard'
import JumpstartKey from '@/components/app/JumpstartKey'
import SavingsCard from '@/components/app/savings-card/SavingsCard'
import ScaledPicture from '../ScaledPicture'

// Made-up systems for the before and after, built from the app's own cards and stacked down a middle
// line: the system, the income, then cards branching off to either side. The same $3,800 comes in:
//   before: $4,550 goes out (high rent, eating out, a car, a credit card, subscriptions), $50 saved
//   after:  $3,630 goes out, $200 of it saved, $170 left over (the rent stays: the changes are ones
//           most people could make)

const RED = '#ef4444'
const BLUE = '#3b82f6'
const GOLD = '#facc15'
const INCOME = 3800

const LINKS = [
  { d: 'M 500 70 V 170', color: GOLD }, // system to income
  { d: 'M 500 630 V 1752', color: RED }, // down the middle
  { d: 'M 500 904 Q 500 920 484 920 H 470', color: RED },
  { d: 'M 500 984 Q 500 1000 516 1000 H 530', color: RED },
  { d: 'M 500 1284 Q 500 1300 484 1300 H 470', color: RED },
  { d: 'M 500 1364 Q 500 1380 516 1380 H 530', color: RED },
  { d: 'M 500 1752 Q 500 1768 484 1768 H 470', color: RED },
  { d: 'M 500 1752 V 1776 Q 500 1792 516 1792 H 530', color: BLUE }, // and the savings, last
]

const SYSTEMS = {
  before: {
    name: 'Month to month',
    rent: 1950, food: { name: 'Eating out', amount: 880 }, car: 640, card: 765, savings: 50,
    // what's left after each stage: below nothing once the bills are paid
    shares: [1, 1, -0.184, -0.197],
    subscriptions: [
      { name: 'Phone', amount: 95 },
      { name: 'Gym', amount: 60 },
      { name: 'Streaming', amount: 58 },
      { name: 'Delivery pass', amount: 32 },
      { name: 'Apps', amount: 20 },
    ],
  },
  after: {
    name: 'On track',
    rent: 1950, food: { name: 'Eating out', amount: 400 }, car: 520, card: 450, savings: 200,
    shares: [1, 1, 0.097, 0.045],
    subscriptions: [
      { name: 'Phone', amount: 55 },
      { name: 'Gym', amount: 30 },
      { name: 'Streaming', amount: 17 },
      { name: 'Apps', amount: 8 },
    ],
  },
}

// where each card goes (isolate keeps its own layers inside it)
const At = ({ x, y, children }: { x: number; y: number; children: React.ReactNode }) => (
  <div data-reveal='rise' className='absolute isolate' style={{ left: x, top: y }}>{children}</div>
)

export default function ExampleSystem({ when }: { when: keyof typeof SYSTEMS }) {
  const system = SYSTEMS[when]
  return (
    <div data-reveal='group'>
    <ScaledPicture width={1000} height={2030}>
      {/* the links, under the cards */}
      <svg className='absolute inset-0 h-full w-full overflow-visible' aria-hidden='true'>
        {LINKS.map(link => (
          <path key={link.d} d={link.d} pathLength={1} className='reveal-draw' fill='none' stroke={link.color} strokeWidth={4} strokeLinecap='round' style={{ filter: `drop-shadow(0 0 6px ${link.color}99)` }} />
        ))}
      </svg>

      <At x={308} y={0}><JumpstartKey systemName={system.name} connectedCount={1} /></At>
      {/* the breakdown is open, so what's left over shows */}
      <At x={132} y={160}><IncomeFlowCard source='Paycheck' payAmount={INCOME} frequency='monthly' shares={system.shares} forceBreakdown /></At>

      <At x={0} y={760}><ExpenseCard name='Rent' amount={system.rent} category='Housing' paidBy='Paycheck' monthlyIncome={INCOME} /></At>
      <At x={520} y={840}><ExpenseCard name={system.food.name} amount={system.food.amount} category='Food' paidBy='Paycheck' monthlyIncome={INCOME} /></At>
      <At x={0} y={1140}><ExpenseCard name='Car payment' amount={system.car} category='Transport' paidBy='Paycheck' monthlyIncome={INCOME} /></At>
      <At x={520} y={1220}><ExpenseCard name='Credit card' amount={system.card} category='Debt' paidBy='Paycheck' monthlyIncome={INCOME} /></At>
      <At x={0} y={1520}><ExpenseGroupCard name='Subscriptions' items={system.subscriptions} paidBy='Paycheck' monthlyIncome={INCOME} /></At>
      <At x={520} y={1600}><SavingsCard name='Emergency fund' amount={system.savings} fundedBy='Paycheck' monthlyIncome={INCOME} /></At>
    </ScaledPicture>
    </div>
  )
}
