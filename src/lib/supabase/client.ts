import { createBrowserClient } from '@supabase/ssr'
import type { SupabaseClient } from '@supabase/supabase-js'
import { SUPABASE_ANON_KEY, SUPABASE_URL, isSupabaseConfigured } from './config'

// Supabase in the browser (sign up / sign in / sign out, and watching the
// signed-in user). The session lives in cookies so the server sees it too.
// null when Supabase isn't set up yet.
let client: SupabaseClient | null = null

export function getBrowserSupabase(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null
  client ??= createBrowserClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  return client
}
