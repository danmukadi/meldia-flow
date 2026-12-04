// What a piece of feedback can hold. Shared by the prompts (what to offer) and the
// server (what to accept), so the two can't drift apart. The plan is docs/feedback.md.

export type FeedbackKind = 'verdict' | 'verdict-why' | 'fix' | 'fix-why' | 'wish' | 'general' | 'wall'

export const VERDICT_ANSWERS = ['spot', 'close', 'no'] as const
export const FIX_ANSWERS = ['yes', 'maybe', 'no'] as const

// the chips on each prompt
export const VERDICT_TAGS = ['I left things out', 'My numbers are rough', 'The advice doesn’t fit me', 'It’s confusing']
export const FIX_TAGS = ['I can’t give that up', 'It’s not enough', 'Not for me']
// which button someone tapped on the plan wall, and which wall it was
export const WALL_ANSWERS = ['signup', 'subscribe', 'later'] as const
export const WALL_TAGS = ['guest', 'free']
export const GENERAL_TAGS = ['Something broke', 'An idea', 'Something else']

export const ANSWERS: Record<FeedbackKind, readonly string[]> = {
  verdict: VERDICT_ANSWERS,
  'verdict-why': VERDICT_ANSWERS,
  fix: FIX_ANSWERS,
  'fix-why': FIX_ANSWERS,
  wish: [],
  general: [],
  wall: WALL_ANSWERS,
}
export const TAGS: Record<FeedbackKind, readonly string[]> = {
  verdict: [],
  'verdict-why': VERDICT_TAGS,
  fix: [],
  'fix-why': FIX_TAGS,
  wish: [],
  general: GENERAL_TAGS,
  wall: WALL_TAGS,
}

export const FEEDBACK_TEXT_MAX = 600

// What the app knows about the moment: never the board's contents, only the kind of
// result and which kinds of finding it raised (like "Spending:Warning").
export interface FeedbackContext {
  runNumber: number
  resultKind: string | null
  findings: string[]
  fixId: string | null
}

export interface FeedbackInput {
  kind: FeedbackKind
  answer?: string
  tags?: string[]
  text?: string
  context: FeedbackContext
}
