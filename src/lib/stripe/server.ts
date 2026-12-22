import 'server-only'
import Stripe from 'stripe'

// Stripe on the server. The key never reaches the browser. null until it's set (see .env.local.example).
// STRIPE_LIVE_SECRET (real money) is used when it's there, which is on Vercel's Production. Everywhere else
// the sandbox key in STRIPE_SECRET_KEY is used, so a laptop never touches live payments by accident.
export function getStripe() {
  const key = process.env.STRIPE_LIVE_SECRET || process.env.STRIPE_SECRET_KEY
  return key ? new Stripe(key) : null
}
