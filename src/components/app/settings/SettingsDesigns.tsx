'use client'

import { useState } from 'react'
import SettingsPage, { type SettingsActions, type SettingsData, type SettingsView } from './SettingsPage'

// The design page's content (/app/test-settings): a switch for who's looking.
// Nothing here is real: every action pretends to work.
const actions: SettingsActions = {
  saveName: async () => null,
  changePassword: async () => null,
  download: async () => true,
  deleteAll: async () => true,
  onLogOut: () => {},
  onLogIn: () => {},
  onSignUp: () => {},
}

const dataFor = (view: SettingsView): SettingsData => ({
  view,
  name: 'Daniel',
  email: 'daniel@example.com',
  runsUsed: 1,
  runLimit: 2,
  systemsUsed: view === 'member' ? 3 : 1,
  systemLimit: view === 'member' ? 20 : 1,
})

export default function SettingsDesigns() {
  const [view, setView] = useState<SettingsView>('free')
  return (
    <div>
      <div className='fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 gap-1 rounded-full bg-black p-1 text-sm font-outfit shadow-xl'>
        {([['free', 'Free account'], ['member', 'Member'], ['guest', 'Guest']] as const).map(([id, label]) => (
          <button key={id} type='button' onClick={() => setView(id)} className={`rounded-full px-4 py-1.5 transition-colors cursor-pointer ${view === id ? 'bg-white text-black' : 'text-gray-300 hover:text-white'}`}>
            {label}
          </button>
        ))}
      </div>
      <SettingsPage key={view} data={dataFor(view)} actions={actions} />
    </div>
  )
}
