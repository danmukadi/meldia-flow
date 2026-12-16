'use client'

import { useEffect } from 'react'
import type { BillingPlan } from '@/lib/pricing'
import PlanChoice from './PlanChoice'

// The plan choice as a modal over the app. Escape, a click outside, or "Not now"
// closes it (that counts as "later").

export default function PlanWall({ variant, notice, onSignUp, onSubscribe, onClose }: {
  variant: 'guest' | 'free'
  notice?: string
  onSignUp: () => void
  onSubscribe: (plan: BillingPlan) => void
  onClose: () => void
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className='fixed inset-0 z-[60] flex items-center justify-center bg-black/30 backdrop-blur-[2px]' onMouseDown={onClose}>
      <div onMouseDown={e => e.stopPropagation()} role='dialog' aria-modal='true' aria-label={variant === 'guest' ? 'Keep going: free account or member' : 'Subscribe to keep going'}>
        <PlanChoice variant={variant} notice={notice} onSignUp={onSignUp} onSubscribe={onSubscribe} onClose={onClose} />
      </div>
    </div>
  )
}
