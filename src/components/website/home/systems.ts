import { groupSize } from '@/lib/flow/geometry'
import { EXPENSE_SIZE, INCOME_FLOW_SIZE, JUMPSTART_KEY_ID, SAVING_SIZE } from '@/lib/flow/constants'
import { analyze } from '@/lib/flow/results'
import type { Board, ExpenseCategory, ExpenseGroupItem, SavingsPurpose } from '@/lib/flow/types'

// Example systems for the homepage (Benefits.tsx): made-up households, but real systems. Each is a board as the app
// holds it, laid out tidily here.
//
// The layout: the system over the incomes in the middle, and what they pay for in a straight column on each side.

type Bill = { name: string; amount: number; category: ExpenseCategory; by: number }
type Group = { name: string; category: ExpenseCategory; items: ExpenseGroupItem[]; by: number }
type Goal = { name: string; amount: number; purpose: SavingsPurpose; goal: number | null; by: number }
type Card = { bill: Bill } | { group: Group } | { goal: Goal }
type Plan = { name: string; card: string; incomes: { source: string; amount: number }[]; left: Card[]; right: Card[] }

const PLANS: Plan[] = [
  {
    name: 'Two paychecks, one home', card: 'Our home',
    incomes: [{ source: 'Hospital job', amount: 3400 }, { source: 'Design job', amount: 2900 }],
    left: [
      { bill: { name: 'Rent', amount: 1850, category: 'Housing', by: 0 } },
      { group: { name: 'Home', category: 'Utilities', by: 0, items: [{ name: 'Electric', amount: 118 }, { name: 'Heating', amount: 95 }, { name: 'Internet', amount: 65 }, { name: 'Water', amount: 42 }] } },
      { bill: { name: 'Car loan', amount: 365, category: 'Debt', by: 1 } },
    ],
    right: [
      { goal: { name: 'House deposit', amount: 700, purpose: 'Goal', goal: 25000, by: 0 } },
      { group: { name: 'Food', category: 'Food', by: 1, items: [{ name: 'Groceries', amount: 640 }, { name: 'Eating out', amount: 280 }, { name: 'Work lunches', amount: 120 }] } },
      { goal: { name: 'Emergency fund', amount: 300, purpose: 'Emergency', goal: 9000, by: 1 } },
    ],
  },
  {
    name: 'Freelance plus weekends', card: 'My money',
    incomes: [{ source: 'Freelance clients', amount: 2650 }, { source: 'Weekend shifts', amount: 720 }],
    left: [
      { bill: { name: 'Studio rent', amount: 1350, category: 'Housing', by: 0 } },
      { group: { name: 'Subscriptions', category: 'Subscriptions', by: 1, items: [{ name: 'Design software', amount: 60 }, { name: 'Gym', amount: 45 }, { name: 'Streaming', amount: 31.98 }, { name: 'Cloud storage', amount: 9.99 }] } },
      { bill: { name: 'Student loan', amount: 285, category: 'Debt', by: 0 } },
    ],
    right: [
      { goal: { name: 'Taxes set aside', amount: 530, purpose: 'General', goal: null, by: 0 } },
      { group: { name: 'Day to day', category: 'Food', by: 1, items: [{ name: 'Groceries', amount: 390 }, { name: 'Eating out', amount: 210 }, { name: 'Bus pass', amount: 70 }] } },
      { goal: { name: 'Emergency fund', amount: 150, purpose: 'Emergency', goal: 6000, by: 0 } },
    ],
  },
  {
    name: 'Family of four', card: 'Family plan',
    incomes: [{ source: 'City transit', amount: 4300 }, { source: 'School office', amount: 2600 }],
    left: [
      { bill: { name: 'Mortgage', amount: 2150, category: 'Housing', by: 0 } },
      { group: { name: 'Two cars', category: 'Transport', by: 0, items: [{ name: 'Car payment', amount: 410 }, { name: 'Gas', amount: 260 }, { name: 'Insurance', amount: 215 }, { name: 'Repairs', amount: 80 }] } },
      { bill: { name: 'Childcare', amount: 1240, category: 'Other', by: 1 } },
    ],
    right: [
      { goal: { name: 'College fund', amount: 450, purpose: 'Goal', goal: 40000, by: 0 } },
      { group: { name: 'Household', category: 'Food', by: 1, items: [{ name: 'Groceries', amount: 980 }, { name: 'Phones', amount: 140 }, { name: 'Kids’ activities', amount: 165 }, { name: 'Clothes', amount: 120 }] } },
      { goal: { name: 'Emergency fund', amount: 750, purpose: 'Emergency', goal: 15000, by: 1 } },
    ],
  },
]

const GAP = 60, SIDE = 480, BETWEEN = 130
const MID_X = SIDE + BETWEEN
export const WIDTH = 2 * SIDE + 2 * BETWEEN + INCOME_FLOW_SIZE.width
export const SYSTEM = { width: 518, height: 108 } // the system card, drawn 1.35 times its size
const heightOf = (c: Card) => ('bill' in c ? EXPENSE_SIZE : 'group' in c ? groupSize(c.group) : SAVING_SIZE).height
const tall = (cards: Card[]) => cards.reduce((sum, c) => sum + heightOf(c), 0) + GAP * (cards.length - 1)
const middleOf = (p: Plan) => SYSTEM.height + 80 + p.incomes.length * (INCOME_FLOW_SIZE.height + GAP) - GAP
export const HEIGHT = Math.max(...PLANS.flatMap(p => [middleOf(p), tall(p.left), tall(p.right)]))

export type Link = { d: string; color: string; to: string } // to: the card it ends at
const RED = '#EF4444', BLUE = '#3B82F6', GOLD = '#EAB308'

function lay(plan: Plan) {
  const top = (HEIGHT - middleOf(plan)) / 2
  const incomeY = (i: number) => top + SYSTEM.height + 80 + i * (INCOME_FLOW_SIZE.height + GAP)
  const centre = MID_X + INCOME_FLOW_SIZE.width / 2
  const board: Board = {
    systemName: plan.card, systemCreatedAt: null, jumpstartPos: { x: centre - 192, y: top }, connections: [],
    incomeFlows: plan.incomes.map((p, i) => ({ id: `pay${i}`, source: p.source, payAmount: p.amount, frequency: 'monthly', position: { x: MID_X, y: incomeY(i) } })),
    expenseFlows: [], expenseGroups: [], savingFlows: [],
  }
  board.incomeFlows.forEach(p => board.connections.push({ from: JUMPSTART_KEY_ID, to: p.id, color: GOLD }))
  // the system's line runs on behind the first income to the next
  const links: Link[] = [{ d: `M ${centre} ${top + SYSTEM.height} V ${incomeY(plan.incomes.length - 1)}`, color: GOLD, to: `pay${plan.incomes.length - 1}` }]
  for (const [cards, x, edge, from] of [[plan.left, 0, SIDE, MID_X], [plan.right, WIDTH - SIDE, WIDTH - SIDE, MID_X + INCOME_FLOW_SIZE.width]] as const) {
    let y = (HEIGHT - tall(cards)) / 2
    cards.forEach((c, i) => {
      const id = `${x ? 'right' : 'left'}${i}`, position = { x, y }, h = heightOf(c)
      const by = 'bill' in c ? c.bill.by : 'group' in c ? c.group.by : c.goal.by
      if ('bill' in c) board.expenseFlows.push({ id, name: c.bill.name, amount: c.bill.amount, category: c.bill.category, frequency: 'monthly', paidBy: `pay${by}`, position })
      else if ('group' in c) board.expenseGroups.push({ id, name: c.group.name, category: c.group.category, items: c.group.items, paidBy: `pay${by}`, position })
      else board.savingFlows.push({ id, name: c.goal.name, amount: c.goal.amount, frequency: 'monthly', purpose: c.goal.purpose, goal: c.goal.goal, fundedBy: `pay${by}`, position })
      const y0 = incomeY(by) + INCOME_FLOW_SIZE.height / 2, y1 = y + h / 2, bend = (edge - from) * 0.55
      board.connections.push({ from: `pay${by}`, to: id, color: 'goal' in c ? BLUE : RED })
      links.push({ d: `M ${from} ${y0} C ${from + bend} ${y0}, ${edge - bend} ${y1}, ${edge} ${y1}`, color: 'goal' in c ? BLUE : RED, to: id })
      y += h + GAP
    })
  }
  const found = analyze(board)
  return { name: plan.name, board, links, found }
}
export type System = ReturnType<typeof lay>
export const SYSTEMS = PLANS.map(lay)

// Example cases (Cases.tsx): the same household before and after. Only the amounts change, so both boards line up card for
// card. Made up, and labelled so on the page: real people's cases can take their place in the same shape.
type Amounts = { left: [number, number]; group: number[]; right: [number, number]; save: number }
type Case = {
  who: string; story: string; pay: { source: string; amount: number }
  left: [name: string, category: ExpenseCategory][]; group: { name: string; category: ExpenseCategory; items: string[] }
  right: [name: string, category: ExpenseCategory][]; goal: { name: string; purpose: SavingsPurpose; goal: number }
  before: Amounts; after: Amounts
}
const ALL: Case[] = [
  {
    who: 'One paycheck, high rent', story: 'Kept the apartment. Cut back on eating out, and brought down the car and credit card payments.',
    pay: { source: 'Paycheck', amount: 3800 },
    left: [['Rent', 'Housing'], ['Car payment', 'Transport']], group: { name: 'Subscriptions', category: 'Subscriptions', items: ['Phone', 'Gym', 'Streaming', 'Apps'] },
    right: [['Eating out', 'Food'], ['Credit card', 'Debt']], goal: { name: 'Emergency fund', purpose: 'Emergency', goal: 5000 },
    before: { left: [1950, 640], group: [95, 60, 58, 52], right: [880, 765], save: 50 },
    after: { left: [1950, 520], group: [55, 30, 17, 8], right: [400, 450], save: 200 },
  },
  {
    who: 'Freelancer, paid by the project', story: 'Saw that software and takeout cost more than the car. Trimmed both, and tax money now goes in first.',
    pay: { source: 'Client work', amount: 4200 },
    left: [['Studio rent', 'Housing'], ['Student loan', 'Debt']], group: { name: 'Work tools', category: 'Subscriptions', items: ['Design software', 'Cloud storage', 'Website', 'Coworking'] },
    right: [['Takeout', 'Food'], ['Car', 'Transport']], goal: { name: 'Taxes set aside', purpose: 'General', goal: 9000 },
    before: { left: [1500, 380], group: [120, 45, 60, 290], right: [690, 430], save: 750 },
    after: { left: [1500, 380], group: [60, 10, 20, 90], right: [310, 430], save: 900 },
  },
  {
    who: 'Parent on one income', story: 'Changed phone plan and insurance, and planned the week’s food. Enough to double what goes toward a family trip.',
    pay: { source: 'Nursing job', amount: 5100 },
    left: [['Mortgage', 'Housing'], ['Childcare', 'Other']], group: { name: 'Household', category: 'Utilities', items: ['Electric', 'Phones', 'Internet', 'Insurance'] },
    right: [['Groceries', 'Food'], ['Car', 'Transport']], goal: { name: 'Family trip', purpose: 'Goal', goal: 3000 },
    before: { left: [1900, 1150], group: [165, 190, 85, 280], right: [980, 460], save: 100 },
    after: { left: [1900, 1150], group: [140, 95, 60, 190], right: [720, 420], save: 200 },
  },
]
const month = (c: Case, a: Amounts, card: string): Plan => ({
  name: c.who, card, incomes: [c.pay],
  left: [
    { bill: { name: c.left[0][0], category: c.left[0][1], amount: a.left[0], by: 0 } },
    { group: { name: c.group.name, category: c.group.category, by: 0, items: c.group.items.map((name, i) => ({ name, amount: a.group[i] })) } },
    { bill: { name: c.left[1][0], category: c.left[1][1], amount: a.left[1], by: 0 } },
  ],
  right: [
    { bill: { name: c.right[0][0], category: c.right[0][1], amount: a.right[0], by: 0 } },
    { goal: { name: c.goal.name, purpose: c.goal.purpose, goal: c.goal.goal, amount: a.save, by: 0 } },
    { bill: { name: c.right[1][0], category: c.right[1][1], amount: a.right[1], by: 0 } },
  ],
})
export const CASES = ALL.map(c => ({ who: c.who, story: c.story, before: lay(month(c, c.before, 'Before')), after: lay(month(c, c.after, 'After')) }))
