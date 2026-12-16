import type { Metadata } from 'next'
import ResetPasswordForm from '@/components/website/ResetPasswordForm'
import PageTitle from '@/components/website/PageTitle'

export const metadata: Metadata = { title: 'Reset password', robots: { index: false } }

// Where the link in a "forgot password" email lands (asked for from the app's sign-in modal).
export default function ResetPasswordPage() {
  return (
    <div className='px-[calc(var(--page-margin)+3rem)] pb-24 pt-[9rem]'>
      <PageTitle label='Account' title='Set a new password' />
      <ResetPasswordForm />
    </div>
  )
}
