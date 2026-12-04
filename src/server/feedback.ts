'use server'

// Receiving feedback (a Server Function, called from the prompts). Guests can send
// it too, so there's no sign-in check; instead every field is checked against a
// short list or a length, because this can be reached by a direct POST. Row Level
// Security on the table lets anyone insert and nobody read.

import { getServerSupabase } from '@/lib/supabase/server'
import { ANSWERS, FEEDBACK_TEXT_MAX, TAGS, type FeedbackKind } from '@/lib/flow/feedback'

const KINDS = Object.keys(ANSWERS) as FeedbackKind[]
const RESULT_KINDS = ['empty', 'overspending', 'plan', 'fits']
const isLabel = (v: unknown, max: number): v is string => typeof v === 'string' && v.length > 0 && v.length <= max && /^[\w :’'-]+$/.test(v)

export async function sendFeedback(input: unknown): Promise<{ ok: boolean }> {
  const fail = { ok: false }
  if (!input || typeof input !== 'object') return fail
  const { kind, answer, tags, text, context } = input as Record<string, unknown>

  if (typeof kind !== 'string' || !(KINDS as string[]).includes(kind)) return fail
  const k = kind as FeedbackKind

  if (answer !== undefined && (typeof answer !== 'string' || !ANSWERS[k].includes(answer))) return fail
  if (ANSWERS[k].length > 0 && answer === undefined) return fail

  const tagList = tags === undefined ? [] : tags
  if (!Array.isArray(tagList) || tagList.length > 8 || !tagList.every((t) => typeof t === 'string' && TAGS[k].includes(t))) return fail

  let message: string | null = null
  if (text !== undefined) {
    if (typeof text !== 'string') return fail
    message = text.trim().slice(0, FEEDBACK_TEXT_MAX) || null
  }
  // a message-only kind needs a message
  if ((k === 'wish' || k === 'general') && !message) return fail

  const ctx = (context && typeof context === 'object' ? context : {}) as Record<string, unknown>
  const runNumber = typeof ctx.runNumber === 'number' && Number.isInteger(ctx.runNumber) && ctx.runNumber >= 0 && ctx.runNumber <= 1000 ? ctx.runNumber : null
  const resultKind = typeof ctx.resultKind === 'string' && RESULT_KINDS.includes(ctx.resultKind) ? ctx.resultKind : null
  const findings = Array.isArray(ctx.findings) ? ctx.findings.filter((f): f is string => isLabel(f, 30)).slice(0, 12) : []
  const fixId = isLabel(ctx.fixId, 40) ? ctx.fixId : null

  const supabase = await getServerSupabase()
  if (!supabase) return fail
  const { data: { user } } = await supabase.auth.getUser() // null for a guest
  const { error } = await supabase.from('feedback').insert({
    user_id: user?.id ?? null,
    kind: k,
    answer: answer ?? null,
    tags: tagList,
    message,
    run_number: runNumber,
    result_kind: resultKind,
    findings,
    fix_id: fixId,
  })
  return { ok: !error }
}
