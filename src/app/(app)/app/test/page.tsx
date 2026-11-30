import { notFound } from 'next/navigation'
import IncomeFlowCard from '@/components/app/income-card/IncomeFlowCard'
import JumpstartKey from '@/components/app/JumpstartKey'
import ExpenseCard from '@/components/app/expense-card/ExpenseCard'
import SavingsCard from '@/components/app/savings-card/SavingsCard'
import ExpenseGroupCard from '@/components/app/expense-card/ExpenseGroupCard'

// Test page for designing components. Finished ones are hidden (flip to true
// to see them again); the expense group card is being designed now.
const SHOW_FINISHED = false

const Page = () => {
  // design playground: only while developing (npm run dev); a 404 in production
  if (process.env.NODE_ENV === 'production') notFound()
  return (
    <div className='flex min-h-screen flex-col items-center justify-center gap-10 py-10'>
      {SHOW_FINISHED && (
        <>
          <IncomeFlowCard />
          <JumpstartKey />
          <ExpenseCard />
          <SavingsCard />
        </>
      )}
      <ExpenseGroupCard />
    </div>
  )
}

export default Page
