import { notFound } from 'next/navigation'
import PlanChoiceDesigns from '@/components/app/auth/PlanChoiceDesigns'

// Design page for the plan wall: nothing is linked yet.
const Page = () => {
  // design playground: only while developing (npm run dev); a 404 in production
  if (process.env.NODE_ENV === 'production') notFound()
  return <PlanChoiceDesigns />
}

export default Page
