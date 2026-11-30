import { NextResponse, type NextRequest } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { SUPABASE_ANON_KEY, SUPABASE_URL, isSupabaseConfigured } from '@/lib/supabase/config'

// Runs before each request: refreshes the Supabase sign-in session and writes
// any updated session cookies onto the response, so server code always sees a
// valid session. (Next.js 16 calls this file `proxy`; it used to be `middleware`.)
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request })
  if (!isSupabaseConfigured) return response

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (toSet) => {
        toSet.forEach(({ name, value }) => request.cookies.set(name, value))
        response = NextResponse.next({ request })
        toSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options))
      },
    },
  })
  // touching the user is what triggers the refresh; nothing is decided here
  await supabase.auth.getUser()
  return response
}

export const config = {
  // the app only (not the marketing site, static files or images)
  matcher: ['/app/:path*'],
}
