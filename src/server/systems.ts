'use server'

// Saving and loading systems (Server Functions, called from the app).
// Every function checks who's signed in and validates its input: these can be
// reached by a direct POST, not only through the app's buttons. Row Level
// Security on the table is the second guard (users only ever see their own rows).

import { getServerSupabase } from '@/lib/supabase/server'
import { isBoard } from '@/lib/flow/validate'
import { systemLimitFor } from '@/lib/flow/plan'
import type { Board } from '@/lib/flow/types'

type Failure = { ok: false; error: 'not-configured' | 'not-signed-in' | 'invalid' | 'failed' | 'limit' }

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
  // a new system: the plan decides how many an account can hold
  const { count } = await supabase.from('flow_systems').select('id', { count: 'exact', head: true }).eq('user_id', user.id)
  if ((count ?? 0) >= systemLimitFor(user)) return { ok: false, error: 'limit' }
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

// Rename one of the signed-in user's systems. The name lives in the board too (it's
// what the app shows on the key), so both are changed.
export async function renameSystem(id: unknown, name: unknown): Promise<{ ok: true; name: string } | Failure> {
  if (!isId(id) || typeof name !== 'string') return { ok: false, error: 'invalid' }
  const clean = name.trim().slice(0, 64)
  if (!clean) return { ok: false, error: 'invalid' }
  const supabase = await getServerSupabase()
  if (!supabase) return { ok: false, error: 'not-configured' }
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { ok: false, error: 'not-signed-in' }
  const { data, error } = await supabase.from('flow_systems').select('board').eq('id', id).eq('user_id', user.id).maybeSingle()
  if (error || !data || !isBoard(data.board)) return { ok: false, error: 'failed' }
  const board: Board = { ...data.board, systemName: clean }
  const { error: updateError } = await supabase.from('flow_systems').update({ name: clean, board }).eq('id', id).eq('user_id', user.id)
  if (updateError) return { ok: false, error: 'failed' }
  return { ok: true, name: clean }
}

// Delete one of the signed-in user's systems for good.
export async function deleteSavedSystem(id: unknown): Promise<{ ok: true } | Failure> {
  if (!isId(id)) return { ok: false, error: 'invalid' }
  const supabase = await getServerSupabase()
  if (!supabase) return { ok: false, error: 'not-configured' }
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { ok: false, error: 'not-signed-in' }
  const { error } = await supabase.from('flow_systems').delete().eq('id', id).eq('user_id', user.id)
  if (error) return { ok: false, error: 'failed' }
  return { ok: true }
}

// Everything the signed-in user has saved, for them to download.
export async function exportSystems(): Promise<
  { ok: true; systems: { name: string; createdAt: string; updatedAt: string; board: Board }[] } | Failure
> {
  const supabase = await getServerSupabase()
  if (!supabase) return { ok: false, error: 'not-configured' }
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { ok: false, error: 'not-signed-in' }
  const { data, error } = await supabase
    .from('flow_systems')
    .select('name, board, created_at, updated_at')
    .eq('user_id', user.id)
    .order('updated_at', { ascending: false })
  if (error) return { ok: false, error: 'failed' }
  return {
    ok: true,
    systems: data.filter((r) => isBoard(r.board)).map((r) => ({ name: r.name, createdAt: r.created_at, updatedAt: r.updated_at, board: r.board as Board })),
  }
}

// Delete every system the signed-in user has saved. The account stays, and so does
// its run count (deleting systems doesn't give runs back).
export async function deleteAllSystems(): Promise<{ ok: true } | Failure> {
  const supabase = await getServerSupabase()
  if (!supabase) return { ok: false, error: 'not-configured' }
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { ok: false, error: 'not-signed-in' }
  const { error } = await supabase.from('flow_systems').delete().eq('user_id', user.id)
  if (error) return { ok: false, error: 'failed' }
  return { ok: true }
}
