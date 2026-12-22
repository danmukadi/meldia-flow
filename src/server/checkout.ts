'use server'

// Starting a subscription (a Server Function): makes a Stripe Checkout page for the signed-in
// account and hands back its address. Paying there is what makes someone a member, through the
// webhook (src/app/api/stripe/webhook), never through anything the browser says.

import { headers } from 'next/headers'
import { isSubscribed } from '@/lib/flow/plan'
import { syncMembership } from '@/lib/stripe/membership'
import { getStripe } from '@/lib/stripe/server'
import { getServerSupabase } from '@/lib/supabase/server'

type Result = { ok: true; url: string } | { ok: false; error: string }

export async function startCheckout(plan: unknown, from: unknown): Promise<Result> {
  const price = plan === 'yearly' ? process.env.STRIPE_PRICE_YEARLY : plan === 'monthly' ? process.env.STRIPE_PRICE_MONTHLY : undefined
  const stripe = getStripe()
  const supabase = await getServerSupabase()
  if (!stripe || !supabase || !price) return { ok: false, error: 'Payments aren’t open yet.' }

  const { data: { user } } = await supabase.auth.getUser()
  if (!user?.email) return { ok: false, error: 'Sign in first, then subscribe.' }
  if (isSubscribed(user)) return { ok: false, error: 'You’re already a member.' }
  const origin = (await headers()).get('origin') // Next has checked that it matches this site
  if (!origin) return { ok: false, error: 'Couldn’t open checkout. Try again in a moment.' }

  try {
    let customer = typeof user.app_metadata.stripe_customer_id === 'string' ? user.app_metadata.stripe_customer_id : undefined
    if (customer) {
      try {
        // paid already, but the account never heard (a missed webhook): don't charge them twice
        if (await syncMembership(stripe, user.id, customer)) return { ok: false, error: 'You’re already a member. Reload the page.' }
      } catch (error) {
        if ((error as { code?: string }).code !== 'resource_missing') throw error
        customer = undefined // a customer from the sandbox, say, after switching to real keys
      }
    }
    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      line_items: [{ price, quantity: 1 }],
      // Stripe Tax works out the tax from the address given at checkout. It only collects where a registration
      // is active in the Stripe Dashboard (Tax -> Locations); with none it adds nothing, and says nothing.
      automatic_tax: { enabled: true },
      ...(customer
        ? { customer, customer_update: { address: 'auto' as const }, billing_address_collection: 'required' as const }
        : { customer_email: user.email }),
      client_reference_id: user.id,
      subscription_data: { metadata: { user_id: user.id } },
      success_url: `${origin}/app/settings?checkout=success`,
      cancel_url: `${origin}${from === 'settings' ? '/app/settings' : '/app'}`,
      // said again, beside the Pay button: it renews by itself, how to stop it, and the refund window
      custom_text: { submit: { message: `Renews automatically every ${plan === 'yearly' ? 'year' : 'month'} until you cancel in Settings. Refund within 7 days of a payment if you ask.` } },
      integration_identifier: 'meldia_flow_checkout_qhzkwmpt',
    })
    return session.url ? { ok: true, url: session.url } : { ok: false, error: 'Couldn’t open checkout. Try again in a moment.' }
  } catch (error) {
    console.error('Checkout failed:', error instanceof Error ? error.message : error)
    return { ok: false, error: 'Couldn’t open checkout. Try again in a moment.' }
  }
}
