import { notFound } from 'next/navigation'
import SettingsDesigns from '@/components/app/settings/SettingsDesigns'

// Design page for Settings: hard-coded, nothing is saved. The switch at the bottom
// shows it as a free account, a member, or a guest.
const Page = () => {
  // design playground: only while developing (npm run dev); a 404 in production
  if (process.env.NODE_ENV === 'production') notFound()
  return <SettingsDesigns />
}

export default Page
