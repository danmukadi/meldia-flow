// Money math shared by the cards, the grid and (later) the server.
// Every amount is entered the way it's actually paid and converted to one
// monthly figure, so everything compares on the same scale.
// Pure TypeScript: no React, safe on the client and the server.

// --- Income ---
// How often the user gets paid, with paychecks per year.
export const PAY_FREQUENCIES = [
  { id: 'weekly', label: 'Weekly', perYear: 52 },
  { id: 'bi-weekly', label: 'Every 2 weeks', perYear: 26 },
  { id: 'semi-monthly', label: 'Twice a month', perYear: 24 },
  { id: 'monthly', label: 'Monthly', perYear: 12 },
] as const
export type PayFrequency = (typeof PAY_FREQUENCIES)[number]['id']

// Income per week, from one paycheck amount and its frequency.
export const weeklyIncome = (payAmount: number, frequency: PayFrequency) =>
  (payAmount * (PAY_FREQUENCIES.find((f) => f.id === frequency)?.perYear ?? 26)) / 52

// Income per year.
export const yearlyIncome = (payAmount: number, frequency: PayFrequency) => weeklyIncome(payAmount, frequency) * 52

// Monthly income: a twelfth of the year, the same rule expenses and savings use,
// so "% of income" and every total compare on one scale.
export const monthlyIncomeOf = (payAmount: number, frequency: PayFrequency) => yearlyIncome(payAmount, frequency) / 12

// Income for one of the income card's periods.
export type Period = 'week' | 'month' | 'year'
export const incomeForPeriod = (payAmount: number, frequency: PayFrequency, period: Period) =>
  period === 'week' ? weeklyIncome(payAmount, frequency)
  : period === 'month' ? monthlyIncomeOf(payAmount, frequency)
  : yearlyIncome(payAmount, frequency)

// --- Expenses ---
// v1: an expense (or an expense group line) is paid monthly or yearly.
export type ExpenseFrequency = 'monthly' | 'yearly'
export const monthlyExpense = (amount: number, frequency: ExpenseFrequency) =>
  frequency === 'yearly' ? amount / 12 : amount

// --- Savings ---
// Weekly / every 2 weeks match paycheck rhythms (saving per paycheck); yearly
// covers things like a yearly retirement deposit.
// People think of a month as 4 weeks and set their contributions that way, so
// for savings a month is 4 weeks (weekly) or 2 paychecks (every 2 weeks), not
// the 52/12 = 4.33 weeks that income and expenses use.
export const SAVINGS_FREQUENCIES = [
  { id: 'weekly', label: 'Weekly', perMonth: 4 },
  { id: 'bi-weekly', label: 'Every 2 weeks', perMonth: 2 },
  { id: 'monthly', label: 'Monthly', perMonth: 1 },
  { id: 'yearly', label: 'Yearly', perMonth: 1 / 12 },
] as const
export type SavingsFrequency = (typeof SAVINGS_FREQUENCIES)[number]['id']
export const monthlySaving = (amount: number, frequency: SavingsFrequency) =>
  amount * (SAVINGS_FREQUENCIES.find((f) => f.id === frequency)?.perMonth ?? 1)

// --- Formatting ---
export const formatCurrency = (n: number) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD' })
// Whole dollars, for results ("$4,320"). Negatives get a real minus sign ("−$120").
export const formatDollars = (n: number) => {
  const text = Math.abs(n).toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
  return n < 0 && Math.round(Math.abs(n)) > 0 ? `−${text}` : text
}
