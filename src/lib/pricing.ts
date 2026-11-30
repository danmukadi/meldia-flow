// Meldia Flow pricing (v1). One place for the numbers, so the paywall, the
// sign-up prompt and checkout all agree. See docs/pricing.md.

export const PRICING = {
  trial: { price: 1, days: 7 }, // $1 for 7 days, after the free runs
  monthly: { price: 9 }, // $9 a month after the trial
  yearly: { price: 79 }, // $79 a year (about $6.58 a month)
  currency: 'USD',
} as const

// How much a yearly plan saves against paying monthly for a year (about 27%).
export const YEARLY_SAVINGS_PERCENT = Math.round((1 - PRICING.yearly.price / (PRICING.monthly.price * 12)) * 100)
