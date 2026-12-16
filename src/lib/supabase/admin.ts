import 'server-only'
import { createClient } from '@supabase/supabase-js'
import { SUPABASE_URL } from './config'

// Supabase with the secret key, which can change any account. Only for code that Stripe's answers
// drive (never anything a person can call with their own input). null until the key is set.
export function getAdminSupabase() {
  const key = process.env.SUPABASE_SECRET_KEY
  if (!SUPABASE_URL || !key) return null
  return createClient(SUPABASE_URL, key, { auth: { persistSession: false, autoRefreshToken: false } })
}
