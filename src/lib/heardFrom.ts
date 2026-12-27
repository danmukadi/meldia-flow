// "How did you find us?", asked (never required) at sign-up and on the phone screen that emails the link.
// The value is what's saved, the label is what people read (short: they're buttons). See docs/supabase-setup.md, section 8.
export const HEARD_FROM = [
  { value: 'tiktok', label: 'TikTok' },
  { value: 'social', label: 'Other social' },
  { value: 'search', label: 'Google' },
  { value: 'ai', label: 'AI chat' },
  { value: 'friend', label: 'A friend' },
  { value: 'other', label: 'Other' },
] as const

export const HEARD_FROM_QUESTION = 'How did you find us?'

export const isHeardFrom = (value: unknown): value is string => HEARD_FROM.some(option => option.value === value)
