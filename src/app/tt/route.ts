import { after, NextResponse, type NextRequest } from 'next/server'
import { SOURCE_COOKIE, SOURCE_DAYS } from '@/lib/linkSource'
import { getAdminSupabase } from '@/lib/supabase/admin'

// www.meldiaflow.com/tt is the link for TikTok. It counts the visit and sends the person to the homepage.
// Counting happens after the redirect has gone out, and never gets in its way. Programs that fetch a link to
// make a preview aren't people, so they're sent on but not counted. (To add another link, such as /ig, copy this
// folder and change SOURCE; the source is a lowercase word, see migration 0006.)

const SOURCE = 'tiktok'
const NOT_A_PERSON = /bot|spider|crawl|preview|facebookexternalhit|headless|curl|wget|python|node-fetch/i

async function count(newVisitor: boolean) {
  const admin = getAdminSupabase()
  if (!admin) return
  const { error } = await admin.rpc('count_click', { p_source: SOURCE, p_new_visitor: newVisitor })
  if (error) console.error('Link count failed:', error.message)
}

function go(request: NextRequest, counted: boolean) {
  const person = counted && !NOT_A_PERSON.test(request.headers.get('user-agent') ?? '')
  const firstTime = !request.cookies.has(SOURCE_COOKIE) // the first link a browser comes through is the one remembered
  if (person) after(() => count(firstTime))

  const response = NextResponse.redirect(new URL('/', request.url))
  response.headers.set('Cache-Control', 'no-store') // so every visit reaches us
  if (person && firstTime) {
    response.cookies.set(SOURCE_COOKIE, SOURCE, { maxAge: SOURCE_DAYS * 24 * 60 * 60, path: '/', sameSite: 'lax', secure: true })
  }
  return response
}

export function GET(request: NextRequest) {
  return go(request, true)
}

// a HEAD request only asks where the link goes, so it isn't a visit
export function HEAD(request: NextRequest) {
  return go(request, false)
}
