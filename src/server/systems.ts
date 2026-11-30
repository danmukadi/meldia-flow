'use server'

// Saving and loading systems (Server Functions, called from the app).
// Every function checks who's signed in and validates its input: these can be
// reached by a direct POST, not only through the app's buttons. Row Level
// Security on the table is the second guard (users only ever see their own rows).

import { getServerSupabase } from '@/lib/supabase/server'
import { isBoard } from '@/lib/flow/validate'
import type { Board } from '@/lib/flow/types'

type Failure = { ok: false; error: 'not-configured' | 'not-signed-in' | 'invalid' | 'failed' }

const isId = (v: unknown): v is string => typeof v === 'string' && /^[0-9a-f-]{36}$/i.test(v)

// Save a system: updates it when `id` is one of the user's systems, otherwise
// creates a new one. Returns its id.
export async function saveSystem(input: { id?: string | null; board: unknown }): Promise<{ ok: true; id: string } | Failure> {
  const supabase = await getServerSupabase()
  if (!supabase) return { ok: false, error: 'not-configured' }
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { ok: false, error: 'not-signed-in' }
  if (!isBoard(input?.board)) return { ok: false, error: 'invalid' }
  const board = input.board
  const name = board.systemName.trim().slice(0, 64) || 'Untitled System'

  if (isId(input.id)) {
    const { data, error } = await supabase
      .from('flow_systems')
      .update({ name, board })
      .eq('id', input.id)
      .eq('user_id', user.id) // only their own (Row Level Security also enforces this)
      .select('id')
      .maybeSingle()
    if (error) return { ok: false, error: 'failed' }
    if (data) return { ok: true, id: data.id }
    // not found (deleted, or someone else's): save as a new system instead
  }
  const { data, error } = await supabase.from('flow_systems').insert({ user_id: user.id, name, board }).select('id').single()
  if (error || !data) return { ok: false, error: 'failed' }
  return { ok: true, id: data.id }
}

// The signed-in user's saved systems, newest first.
export async function listSystems(): Promise<
  { ok: true; systems: { id: string; name: string; updatedAt: string }[] } | Failure
> {
  const supabase = await getServerSupabase()
  if (!supabase) return { ok: false, error: 'not-configured' }
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { ok: false, error: 'not-signed-in' }
  const { data, error } = await supabase
    .from('flow_systems')
    .select('id, name, updated_at')
    .eq('user_id', user.id)
    .order('updated_at', { ascending: false })
  if (error) return { ok: false, error: 'failed' }
  return { ok: true, systems: data.map((r) => ({ id: r.id, name: r.name, updatedAt: r.updated_at })) }
}

// One of the signed-in user's systems.
export async function loadSystem(id: unknown): Promise<{ ok: true; board: Board } | Failure> {
  if (!isId(id)) return { ok: false, error: 'invalid' }
  const supabase = await getServerSupabase()
  if (!supabase) return { ok: false, error: 'not-configured' }
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { ok: false, error: 'not-signed-in' }
  const { data, error } = await supabase.from('flow_systems').select('board').eq('id', id).eq('user_id', user.id).maybeSingle()
  if (error || !data || !isBoard(data.board)) return { ok: false, error: 'failed' }
  return { ok: true, board: data.board }
}
