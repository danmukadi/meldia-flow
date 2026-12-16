'use client'

import { useEffect, useState } from 'react'
import type { User } from '@supabase/supabase-js'
import { isSubscribed } from '@/lib/flow/plan'
import { getBrowserSupabase } from '@/lib/supabase/client'
import { isSupabaseConfigured } from '@/lib/supabase/config'

// The signed-in user (null = a guest), kept up to date as they sign up, in or out.
export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [isReady, setIsReady] = useState(!isSupabaseConfigured) // nothing to wait for without Supabase

  useEffect(() => {
    const supabase = getBrowserSupabase()
    if (!supabase) return
    supabase.auth.getUser().then(async ({ data }) => {
      setUser(data.user)
      setIsReady(true)
      // membership changed since the session was issued: get a new one, which the database reads
      const { data: stored } = await supabase.auth.getSession()
      if (data.user && isSubscribed(data.user) !== isSubscribed(stored.session?.user)) await supabase.auth.refreshSession()
    }).catch(() => setIsReady(true)) // can't reach Supabase: carry on as a guest
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null))
    return () => listener.subscription.unsubscribe()
  }, [])

  return { user, isReady, isConfigured: isSupabaseConfigured }
}
