'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { getBrowserSupabase } from '@/lib/supabase/client'
import { isSubscribed, systemLimitFor } from '@/lib/flow/plan'
import { RUN_LIMITS } from '@/lib/flow/constants'
import { deleteAllSystems, exportSystems, listSystems } from '@/server/systems'
import { getRunsUsed } from '@/server/runs'
import { clearSessionBoard } from '@/hooks/boardStorage'
import SignUpPrompt, { friendlyError, type SignUpReason } from '../auth/SignUpPrompt'
import LogOutConfirm from '../auth/LogOutConfirm'
import SettingsPage, { type SettingsActions, type SettingsData } from './SettingsPage'

// The real Settings page (/app/settings): who's signed in, what they've used and
// the things they can change. The look is in SettingsPage.tsx.

const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || undefined

export default function SettingsScreen() {
  const router = useRouter()
  const { user, isReady } = useAuth()
  const [runsUsed, setRunsUsed] = useState<number | null>(null)
  const [systemsUsed, setSystemsUsed] = useState<number | null>(null)
  const [signUp, setSignUp] = useState<SignUpReason | null>(null)
  const [confirmingLogout, setConfirmingLogout] = useState(false)

  // what this account has used (the page is set up as a guest's until this comes back)
  const userId = user?.id
  useEffect(() => {
    if (!userId) return
    let cancelled = false
    getRunsUsed().then((r) => { if (!cancelled && r.ok) setRunsUsed(r.used) })
    listSystems().then((r) => { if (!cancelled && r.ok) setSystemsUsed(r.systems.length) })
    return () => { cancelled = true }
  }, [userId])

  if (!isReady) return <div className='min-h-screen bg-gray-50 dark:bg-gray-800/60' />

  const supabase = getBrowserSupabase()
  const member = isSubscribed(user)
  const data: SettingsData = {
    view: !user ? 'guest' : member ? 'member' : 'free',
    name: typeof user?.user_metadata?.name === 'string' ? user.user_metadata.name : '',
    email: user?.email ?? '',
    runsUsed,
    runLimit: RUN_LIMITS.free,
    systemsUsed,
    systemLimit: systemLimitFor(user),
    contactEmail: CONTACT_EMAIL,
  }

  const actions: SettingsActions = {
    saveName: async (name) => {
      if (!supabase) return 'Accounts aren’t set up yet.'
      try {
        const { error } = await supabase.auth.updateUser({ data: { name } })
        return error ? friendlyError(error).text : null
      } catch {
        return 'Can’t reach the server. Check your connection and try again.'
      }
    },
    changePassword: async (current, next) => {
      if (!supabase || !user?.email) return 'Accounts aren’t set up yet.'
      try {
        // prove it's them first: the current password has to be right
        const check = await supabase.auth.signInWithPassword({ email: user.email, password: current })
        if (check.error) {
          return check.error.code === 'invalid_credentials' ? 'That isn’t your current password.' : friendlyError(check.error).text
        }
        const { error } = await supabase.auth.updateUser({ password: next })
        if (error) return error.code === 'same_password' ? 'Choose one that’s different from your current password.' : friendlyError(error).text
        return null
      } catch {
        return 'Can’t reach the server. Check your connection and try again.'
      }
    },
    download: async () => {
      try {
        const result = await exportSystems()
        if (!result.ok) return false
        const file = JSON.stringify({ app: 'Meldia Flow', exportedAt: new Date().toISOString(), systems: result.systems }, null, 2)
        const url = URL.createObjectURL(new Blob([file], { type: 'application/json' }))
        const link = document.createElement('a')
        link.href = url
        link.download = 'meldia-flow-systems.json'
        link.click()
        URL.revokeObjectURL(url)
        return true
      } catch {
        return false
      }
    },
    deleteAll: async () => {
      try {
        const result = await deleteAllSystems()
        if (result.ok) setSystemsUsed(0)
        return result.ok
      } catch {
        return false
      }
    },
    onLogOut: () => setConfirmingLogout(true),
    onLogIn: () => setSignUp('login'),
    onSignUp: () => setSignUp('save'),
  }

  return (
    <>
      {/* a new page for each account, so the form fields start fresh */}
      <SettingsPage key={userId ?? 'guest'} data={data} actions={actions} />

      {signUp && <SignUpPrompt reason={signUp} onClose={() => setSignUp(null)} onSignedIn={() => setSignUp(null)} />}

      {confirmingLogout && (
        <LogOutConfirm
          onCancel={() => setConfirmingLogout(false)}
          onConfirm={async () => {
            // everything is already saved in the account (the app saves as you work)
            await supabase?.auth.signOut()
            clearSessionBoard()
            router.push('/app')
          }}
        />
      )}
    </>
  )
}
