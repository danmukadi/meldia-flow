import Link from 'next/link'
import IncomeFlowCard from '@/components/app/income-card/IncomeFlowCard'
import SavingsCard from '@/components/app/savings-card/SavingsCard'
import ScaledPicture from '@/components/website/ScaledPicture'
import OnScreen from './OnScreen'
import './simulation.css'

// The last call to action, on the dotted board of "How it works" (Simulation.tsx): the earlier homepage's closing words,
// and under them a paycheck whose money runs through the button and on into savings. The cards are the app's own, as
// pictures; on a smaller screen it's the words and the button.

const Line = () => (
  <OnScreen className='h-4 min-w-10 flex-1 max-xl:hidden'>
    <svg aria-hidden className='h-full w-full' stroke='#3b82f6' strokeLinecap='round'>
      <line x1='0' x2='100%' y1='8' y2='8' strokeWidth={2} />
      <line x1='0' x2='100%' y1='8' y2='8' strokeWidth={7} strokeDasharray='0 34' className='sim-money' />
    </svg>
  </OnScreen>
)

export default function LastCall() {
  return (
    <section id='start' aria-labelledby='start-title' className='bg-[#EFF6F1] bg-[radial-gradient(rgba(11,107,79,0.28)_1px,transparent_1.2px)] bg-center bg-size-[24px_24px] px-6 pb-30 pt-16 text-center text-[#2A2205] sm:px-8 lg:pb-40 lg:pt-32'>
      <h2 id='start-title' className='mx-auto max-w-[44rem] text-balance font-outfit text-[clamp(2.25rem,5vw,4rem)] font-medium leading-none tracking-[-0.05em]'>See where your next paycheck is going</h2>
      <p className='mx-auto mt-5 max-w-[30rem] text-pretty font-jetbrains-mono text-sm leading-relaxed text-[#2A2205]/80'>Map it before it lands. It takes a few minutes, and there’s no card to enter.</p>

      <div className='mx-auto mt-10 flex max-w-[76rem] items-center justify-center xl:mt-12'>
        <div inert className='w-[20rem] shrink-0 text-left text-black max-xl:hidden'>
          <ScaledPicture width={736} height={480}><OnScreen className='h-full w-full'><IncomeFlowCard source='Paycheck' payAmount={3800} frequency='monthly' /></OnScreen></ScaledPicture>
        </div>
        <Line />
        <Link href='/app' className='shrink-0 bg-[#2A2205] px-8 py-4 font-geist-mono text-base text-white transition-[transform,background-color] duration-150 hover:bg-[#0B6B4F] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2A2205]'>Map your flow, free</Link>
        <Line />
        <div inert className='w-[16rem] shrink-0 text-left text-black max-xl:hidden'>
          <ScaledPicture width={480} height={384}><OnScreen className='h-full w-full'><SavingsCard name='Emergency fund' amount={400} fundedBy='Paycheck' monthlyIncome={3800} goal={5000} /></OnScreen></ScaledPicture>
        </div>
      </div>
    </section>
  )
}
