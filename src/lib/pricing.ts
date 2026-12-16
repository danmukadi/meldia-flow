// Meldia Flow pricing (v1). One place for the numbers, so the paywall, the
// sign-up prompt and checkout all agree. See docs/pricing.md.

export const PRICING = {
  monthly: { price: 9 }, // $9 a month (no trial: decided, see docs/pricing.md)
  yearly: { price: 79 }, // $79 a year (about $6.58 a month)
  currency: 'USD',
} as const

// How much a yearly plan saves against paying monthly for a year (about 27%).
export const YEARLY_SAVINGS_PERCENT = Math.round((1 - PRICING.yearly.price / (PRICING.monthly.price * 12)) * 100)

export type BillingPlan = 'monthly' | 'yearly'

// Stripe's customer portal, where members cancel or change their card (Settings). It's a public link.
// The fallback is the TEST portal: set NEXT_PUBLIC_STRIPE_PORTAL_URL to the live one before taking payments.
export const STRIPE_PORTAL_URL = process.env.NEXT_PUBLIC_STRIPE_PORTAL_URL || 'https://billing.stripe.com/p/login/test_28EeVc7TTg8g74h6gI6sw00'
