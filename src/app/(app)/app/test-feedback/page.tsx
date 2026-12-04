import { notFound } from 'next/navigation'
import FeedbackDesigns from '@/components/app/feedback/FeedbackDesigns'

// Design page for the feedback prompts: nothing is sent. Click through every state.
const Page = () => {
  // design playground: only while developing (npm run dev); a 404 in production
  if (process.env.NODE_ENV === 'production') notFound()
  return <FeedbackDesigns />
}

export default Page
