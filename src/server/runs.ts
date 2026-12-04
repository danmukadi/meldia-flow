'use server'

// Counting runs for signed-in accounts (a Server Function). The count lives in the
// database and only `consume_run` can raise it (see migration 0004), so clearing the
// browser or switching computers doesn't give a free account its runs back.

import { getServerSupabase } from '@/lib/supabase/server'

export async function consumeRun(): Promise<{ ok: true; allowed: boolean; used: number } | { ok: false }> {
  const supabase = await getServerSupabase()
  if (!supabase) return { ok: false }
  const { data, error } = await supabase.rpc('consume_run')
  if (error || !data || typeof data.allowed !== 'boolean') return { ok: false }
  return { ok: true, allowed: data.allowed, used: Number(data.runs) || 0 }
}

// How many runs the signed-in account has used (for the Settings page).
export async function getRunsUsed(): Promise<{ ok: true; used: number } | { ok: false }> {
  const supabase = await getServerSupabase()
  if (!supabase) return { ok: false }
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { ok: false }
  const { data, error } = await supabase.from('flow_usage').select('runs').eq('user_id', user.id).maybeSingle()
  if (error) return { ok: false }
  return { ok: true, used: data?.runs ?? 0 }
}
