'use client'

import PlanChoice from './PlanChoice'

// The design page's content (/app/test-plans). Nothing happens on a click.
const noop = () => {}

export default function PlanChoiceDesigns() {
  return (
    <div className='min-h-screen bg-gray-100 px-10 py-12'>
      <p className='mb-10 text-3xl font-outfit text-black'>Plan wall designs</p>
      <div className='flex flex-wrap items-start gap-x-14 gap-y-14'>
        <div>
          <p className='mb-3 text-lg font-outfit text-black'>A guest, after their one run</p>
          <PlanChoice variant='guest' onSignUp={noop} onSubscribe={noop} onClose={noop} />
        </div>
        <div>
          <p className='mb-3 text-lg font-outfit text-black'>A free account, after its two runs</p>
          <PlanChoice variant='free' onSignUp={noop} onSubscribe={noop} onClose={noop} />
        </div>
      </div>
    </div>
  )
}
