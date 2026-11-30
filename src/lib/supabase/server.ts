import 'server-only'
import { cookies } from 'next/headers'
import { createServerClient } from '@supabase/ssr'
import { SUPABASE_ANON_KEY, SUPABASE_URL, isSupabaseConfigured } from './config'

// Supabase on the server (Server Functions), acting as the signed-in user
// from the request's cookies. A new client per request; never shared.
// null when Supabase isn't set up yet.
export async function getServerSupabase() {
  if (!isSupabaseConfigured) return null
  const cookieStore = await cookies()
  return createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (toSet) => {
        try {
          toSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
        } catch {
          // Called from somewhere cookies can't be set; proxy.ts keeps the session fresh.
        }
      },
    },
  })
}
