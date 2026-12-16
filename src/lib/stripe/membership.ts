import 'server-only'
import type Stripe from 'stripe'
import { getAdminSupabase } from '@/lib/supabase/admin'

// past_due keeps access while Stripe retries the card; it ends when Stripe gives up.
const PAID = ['active', 'trialing', 'past_due']

// Sets an account's `subscribed` flag to what Stripe says right now, and remembers its Stripe
// customer. It asks Stripe instead of trusting one event, so late or repeated events do no harm.
export async function syncMembership(stripe: Stripe, userId: string, customerId: string): Promise<boolean> {
  const admin = getAdminSupabase()
  if (!admin) throw new Error('SUPABASE_SECRET_KEY is not set')

  const { data } = await stripe.subscriptions.list({ customer: customerId, status: 'all', limit: 20 })
  const subscribed = data.some((subscription) => PAID.includes(subscription.status))

  const { error } = await admin.auth.admin.updateUserById(userId, { app_metadata: { subscribed, stripe_customer_id: customerId } })
  if (error && error.status !== 404) throw error // 404: the account is gone, so there's nothing to set
  return subscribed
}
