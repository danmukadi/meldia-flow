import { sendFeedback } from '@/server/feedback'
import { getFeedbackState } from '@/hooks/feedbackStore'
import type { Analysis } from '@/lib/flow/results'
import type { FeedbackContext, FeedbackKind } from '@/lib/flow/feedback'

// What a prompt hands over when it's answered.
export interface PromptData {
  why?: boolean // the follow-up (chips and text) after a one-tap answer
  answer?: string
  tags?: string[]
  text?: string
}

// Send one answer, with the moment it was given in. Resolves to whether it got there.
export async function sendPrompt(base: 'verdict' | 'fix' | 'wish' | 'general' | 'wall', data: PromptData, analysis: Analysis | null, fixId: string | null = null): Promise<boolean> {
  const kind: FeedbackKind = data.why ? (`${base}-why` as FeedbackKind) : base
  const context: FeedbackContext = {
    runNumber: getFeedbackState().runs,
    resultKind: analysis?.kind ?? null,
    // only the kind of finding ("Spending:Warning"), never a name the user typed
    findings: analysis ? [...analysis.problems, ...analysis.working].map((f) => `${f.kind}:${f.tag}`) : [],
    fixId,
  }
  try {
    const result = await sendFeedback({ kind, answer: data.answer, tags: data.tags, text: data.text, context })
    return result.ok
  } catch {
    return false
  }
}
