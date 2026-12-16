import type Stripe from 'stripe'
import { syncMembership } from '@/lib/stripe/membership'
import { getStripe } from '@/lib/stripe/server'

// Where Stripe says what happened to a subscription. Every message is checked against the signing
// secret first. Anything that throws answers 500, and Stripe sends it again later.
export async function POST(request: Request) {
  const stripe = getStripe()
  const secret = process.env.STRIPE_WEBHOOK_SECRET
  if (!stripe || !secret) return new Response('Payments are not set up', { status: 503 })

  let event: Stripe.Event
  try {
    // the signature is over the body exactly as sent, so it's read as text
    event = stripe.webhooks.constructEvent(await request.text(), request.headers.get('stripe-signature') ?? '', secret)
  } catch {
    return new Response('Bad signature', { status: 400 })
  }

  switch (event.type) {
    case 'checkout.session.completed':
    case 'checkout.session.async_payment_succeeded': {
      const { client_reference_id: userId, customer } = event.data.object
      if (userId && typeof customer === 'string') await syncMembership(stripe, userId, customer)
      break
    }
    case 'customer.subscription.updated':
    case 'customer.subscription.deleted': {
      const { metadata, customer } = event.data.object
      if (metadata.user_id && typeof customer === 'string') await syncMembership(stripe, metadata.user_id, customer)
      break
    }
  }
  return new Response('ok')
}
