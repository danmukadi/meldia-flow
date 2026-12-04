import type { Metadata } from 'next'
import SettingsScreen from '@/components/app/settings/SettingsScreen'

export const metadata: Metadata = { title: 'Settings' }

// Settings: a full page of its own, reached from the cog in the sidebar.
const Page = () => <SettingsScreen />

export default Page
