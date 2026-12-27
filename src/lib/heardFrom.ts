// "How did you hear about us?", asked (never required) at sign-up and on the phone screen that emails the link.
// The value is what's saved, the label is what people read. See docs/supabase-setup.md, section 8.
export const HEARD_FROM = [
  { value: 'tiktok', label: 'TikTok' },
  { value: 'social', label: 'Another social app' },
  { value: 'search', label: 'Google or another search' },
  { value: 'ai', label: 'ChatGPT or another AI' },
  { value: 'friend', label: 'A friend' },
  { value: 'other', label: 'Somewhere else' },
] as const

export const HEARD_FROM_QUESTION = 'How did you hear about us? (optional)'

export const isHeardFrom = (value: unknown): value is string => HEARD_FROM.some(option => option.value === value)
