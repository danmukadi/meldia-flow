import { SYSTEM_LIMITS } from './constants'

// Which plan someone is on. Payments aren't built yet, so a subscription is a flag
// in the user's `app_metadata` (`subscribed: true`). Only the server side of Supabase
// can write app_metadata, so users can't give it to themselves (user_metadata they
// could). When Stripe arrives, its webhook sets the same flag.

type WithAppMetadata = { app_metadata?: Record<string, unknown> } | null | undefined

export const isSubscribed = (user: WithAppMetadata) => user?.app_metadata?.subscribed === true

export const systemLimitFor = (user: WithAppMetadata) => (isSubscribed(user) ? SYSTEM_LIMITS.paid : SYSTEM_LIMITS.free)
