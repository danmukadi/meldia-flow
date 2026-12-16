import 'server-only'
import Stripe from 'stripe'

// Stripe on the server. The key never reaches the browser. null until it's set (see .env.local.example).
export function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY
  return key ? new Stripe(key) : null
}
