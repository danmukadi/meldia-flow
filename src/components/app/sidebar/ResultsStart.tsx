'use client'

import Sterling from '../Sterling'

// The Results tab before a run: Sterling in the middle, and a checklist of what
// it takes to get results. The steps tick themselves off as the board gets
// ready (the sidebar works out which are done).

export default function ResultsStart({ steps }: { steps: { label: string; done: boolean }[] }) {
  // the first step still to do is the one to look at next
  const next = steps.findIndex(step => !step.done)

  return (
    <div className='flex flex-1 flex-col items-center justify-center pb-24 text-center'>
      <Sterling size={40} />
      <p className='mt-5 text-xl font-outfit text-black dark:text-gray-200'>Let’s get your results going.</p>
      <p className='mt-1 text-sm font-light font-outfit text-gray-400 dark:text-gray-500'>Tick these off, then run your system.</p>

      <ul className='mt-6 flex flex-col gap-3 text-left'>
        {steps.map((step, i) => (
          <li key={step.label} className='flex items-center gap-3 font-outfit text-sm'>
            {step.done ? (
              <span className='flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-green-500 text-white'>
                <i className='bx bx-check text-base'></i>
              </span>
            ) : (
              <span className='h-5 w-5 shrink-0 rounded-full border border-dashed border-gray-300 dark:border-gray-700' />
            )}
            <span className={step.done ? 'text-gray-400 dark:text-gray-500 line-through' : i === next ? 'text-black dark:text-gray-200' : 'text-gray-500 dark:text-gray-400'}>{step.label}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
