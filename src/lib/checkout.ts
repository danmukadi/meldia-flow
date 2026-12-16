import { startCheckout } from '@/server/checkout'
import type { BillingPlan } from './pricing'

// Sends the browser to Stripe's checkout page. Returns what to tell the person if it couldn't.
export async function goToCheckout(plan: BillingPlan, from: 'app' | 'settings'): Promise<string | null> {
  try {
    const result = await startCheckout(plan, from)
    if (!result.ok) return result.error
    window.location.assign(result.url)
    return null
  } catch {
    return 'Couldn’t open checkout. Check your connection and try again.'
  }
}
