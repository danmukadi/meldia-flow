// Where a visitor came from, for the shared links (www.meldiaflow.com/tt). The link's page sets a small
// cookie holding just the source ("tiktok"); sign-up reads it so the account is tagged with it.
// See docs/supabase-setup.md, section 8.

export const SOURCE_COOKIE = 'flow_src'
export const SOURCE_DAYS = 30

// Browser only: the source this visitor arrived from, if any.
export function sourceFromCookie(): string | null {
  const match = document.cookie.match(new RegExp(`(?:^|; )${SOURCE_COOKIE}=([a-z]{1,20})(?:;|$)`))
  return match ? match[1] : null
}
