'use server'

// "Email me the link" (a Server Function), for people who land on a phone or tablet. It sends one fixed
// email with a link to the app, so they can open it later on a computer. Because anyone can call it, and it
// makes our domain send mail, it is deliberately small:
//   - the message is fixed: nothing the visitor types ends up in it except where it goes
//   - the link is fixed too (SITE_URL), never taken from the request
//   - limits per address, per visitor and in total, so it can't be used to flood someone's inbox or to
//     use up the email quota that sign-up and password-reset emails share (docs/supabase-setup.md, section 7)
//   - a hidden field that people never fill in but bots do
// What's kept for the limits is scrambled (migration 0005): no readable email or IP address.

import { createHmac } from 'node:crypto'
import { headers } from 'next/headers'
import { after } from 'next/server'
import { isHeardFrom } from '@/lib/heardFrom'
import { getAdminSupabase } from '@/lib/supabase/admin'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.meldiaflow.com'
const FROM = process.env.EMAIL_FROM || 'Meldia Flow <no-reply@mail.meldiaflow.com>'
const SUBJECT = 'Your link to Meldia Flow'

const HOUR = 60 * 60 * 1000
const LIMITS = { perEmailPerHour: 2, perIpPerHour: 6, allPerHour: 40, allPerDay: 150 }

type Result = { ok: true } | { ok: false; error: string }

const TEXT = `Here's your link to Meldia Flow:

${SITE_URL}/app

Meldia Flow works best on a laptop or desktop, with a mouse or trackpad. Open the link when you're at yours.

You're getting this because someone asked us to email this link to this address. If that wasn't you, ignore this email. We won't send anything else.`

const HTML = `<div style="background:#f6f6f7;padding:32px 16px;font-family:-apple-system,'Segoe UI',Helvetica,Arial,sans-serif">
  <div style="max-width:480px;margin:0 auto;background:#ffffff;border:1px solid #e5e5e5;border-radius:16px;padding:32px">
    <img src="${SITE_URL}/logo/meldia-flow-logo.png" alt="Meldia Flow" height="36" style="display:block;height:36px;width:auto">
    <h1 style="margin:28px 0 12px;font-size:24px;line-height:1.25;color:#000000">Here’s your link to Meldia Flow</h1>
    <p style="margin:0 0 24px;font-size:16px;line-height:1.6;color:#52525b">Meldia Flow works best on a laptop or desktop, with a mouse or trackpad. Open it when you’re at yours.</p>
    <a href="${SITE_URL}/app" style="display:inline-block;background:#ffc700;color:#000000;text-decoration:none;font-weight:600;font-size:16px;padding:12px 24px;border-radius:999px">Open Meldia Flow</a>
    <p style="margin:28px 0 0;font-size:14px;line-height:1.5;color:#71717a">Or paste this into your browser:<br>${SITE_URL}/app</p>
    <p style="margin:28px 0 0;font-size:12px;line-height:1.5;color:#a1a1aa">You’re getting this because someone asked us to email this link to this address. If that wasn’t you, ignore this email. We won’t send anything else.</p>
  </div>
</div>`

const scramble = (value: string) => createHmac('sha256', process.env.SUPABASE_SECRET_KEY ?? '').update(value).digest('hex')

export async function emailMeTheLink(email: unknown, website: unknown, heardFrom?: unknown): Promise<Result> {
  // the hidden field: a person never fills it in. Say "sent" and do nothing.
  if (typeof website === 'string' && website !== '') return { ok: true }

  const address = typeof email === 'string' ? email.trim().toLowerCase() : ''
  if (address.length > 254 || !/^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/.test(address)) {
    return { ok: false, error: 'That doesn’t look like an email address. Check it and try again.' }
  }

  const admin = getAdminSupabase()
  const apiKey = process.env.MELDIA_RESEND_KEY
  if (!admin || !apiKey) return { ok: false, error: 'Email isn’t set up yet. Please try again later.' }
  const busy = { ok: false as const, error: 'We’re sending a lot of these right now. Please try again in a little while.' }

  const h = await headers()
  const ip = h.get('x-forwarded-for')?.split(',')[0].trim() || h.get('x-real-ip') || 'unknown'
  const emailHash = scramble(`email:${address}`)
  const ipHash = scramble(`ip:${ip}`)
  const now = Date.now()
  const hourAgo = new Date(now - HOUR).toISOString()
  const dayAgo = new Date(now - 24 * HOUR).toISOString()

  try {
    await admin.from('link_requests').delete().lt('created_at', dayAgo) // nothing is kept past a day
    const count = async (column: 'email_hash' | 'ip_hash' | null, value: string, since: string) => {
      let query = admin.from('link_requests').select('id', { count: 'exact', head: true }).gte('created_at', since)
      if (column) query = query.eq(column, value)
      const { count: n, error } = await query
      if (error) throw error
      return n ?? 0
    }
    if ((await count('email_hash', emailHash, hourAgo)) >= LIMITS.perEmailPerHour) {
      return { ok: false, error: 'We’ve already sent that address a link. Check your inbox, and your spam folder.' }
    }
    if ((await count('ip_hash', ipHash, hourAgo)) >= LIMITS.perIpPerHour) return busy
    if ((await count(null, '', hourAgo)) >= LIMITS.allPerHour || (await count(null, '', dayAgo)) >= LIMITS.allPerDay) return busy

    // count it first, so two quick taps can't both slip under a limit; take it back if the email fails
    const { data: row, error: insertError } = await admin.from('link_requests').insert({ email_hash: emailHash, ip_hash: ipHash }).select('id').single()
    if (insertError) throw insertError
    const sent = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: FROM, to: [address], subject: SUBJECT, html: HTML, text: TEXT }),
      signal: AbortSignal.timeout(10_000),
    })
    if (!sent.ok) {
      await admin.from('link_requests').delete().eq('id', row.id)
      console.error('Email link: Resend answered', sent.status)
      return { ok: false, error: 'We couldn’t send that just now. Please try again in a moment.' }
    }
    // how they heard about us, if they said: added to a daily count, apart from the address (migration 0007).
    // Only after an email has gone out, so the limits above cover it too, and never in the email's way.
    if (isHeardFrom(heardFrom)) {
      after(async () => {
        const { error } = await admin.rpc('count_heard_from', { p_answer: heardFrom })
        if (error) console.error('Heard-from count failed:', error.message)
      })
    }
    return { ok: true }
  } catch (error) {
    console.error('Email link failed:', error instanceof Error ? error.message : error)
    return { ok: false, error: 'We couldn’t send that just now. Please try again in a moment.' }
  }
}
