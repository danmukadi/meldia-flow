'use client'

import { FeedbackLink, FixPrompt, SidebarFrame, VerdictPrompt, WishPrompt } from './FeedbackPrompts'

// The design page's content (/app/test-feedback). Nothing is sent: every answer
// is pretended to have got through.
const send = async () => true

export default function FeedbackDesigns() {
  return (
    <div className='min-h-screen bg-gray-100 dark:bg-gray-800 px-10 py-12'>
      <p className='mb-10 text-3xl font-outfit text-black dark:text-gray-200'>Feedback designs</p>
      <div className='flex flex-wrap items-start gap-x-14 gap-y-14'>
        <SidebarFrame title='1. After the first run' note='Bottom of Results, once Sterling has finished.'>
          <VerdictPrompt onSend={send} />
        </SidebarFrame>
        <SidebarFrame title='2. On a fix' note='Bottom of a fix’s page.'>
          <FixPrompt onSend={send} />
        </SidebarFrame>
        <SidebarFrame title='3. After the second run' note='Bottom of Results, only on the second run.'>
          <WishPrompt onSend={send} />
        </SidebarFrame>
        <SidebarFrame title='4. Always there' note='Sidebar footer. Click it.'>
          <FeedbackLink onSend={send} />
        </SidebarFrame>
      </div>
    </div>
  )
}
