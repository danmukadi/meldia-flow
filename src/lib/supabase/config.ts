// Supabase connection settings, from .env.local (see .env.local.example).
// The "anon" / publishable key is safe in the browser: Row Level Security on
// the database decides what each signed-in user can read and write.
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ''

// Until the keys are added, accounts and saving stay off (the app still works
// as a guest, saving to the browser only).
export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY)
