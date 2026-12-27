import { HEARD_FROM, HEARD_FROM_QUESTION } from '@/lib/heardFrom'

// "How did you find us?" with every answer in view: one tap picks it, another takes it back. It's the app's own way of
// asking (the pills in command-center/forms, like "Paid by (optional)"). Used at sign-up (SignUpPrompt.tsx) and, bigger
// for thumbs and in navy on pale blue, on the phone screen (EmailLinkForm.tsx).

const LOOK = {
  app: {
    question: 'text-gray-400 dark:text-gray-500',
    optional: 'text-gray-300 dark:text-gray-600',
    pill: 'px-2.5 py-1 text-xs focus-visible:outline-black dark:focus-visible:outline-gray-200',
    off: 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700',
    on: 'bg-black text-white dark:bg-gray-200 dark:text-black',
  },
  blue: {
    question: 'text-[#08213D]/75',
    optional: '',
    pill: 'px-3.5 py-2.5 text-[13px] leading-4 focus-visible:outline-[#08213D]',
    off: 'bg-[#08213D]/[0.08] text-[#08213D]/85',
    on: 'bg-[#08213D] text-white',
  },
}

export default function HeardFrom({ value, onChange, look = 'app' }: { value: string; onChange: (value: string) => void; look?: keyof typeof LOOK }) {
  const style = LOOK[look]
  return (
    <div role='group' aria-label={`${HEARD_FROM_QUESTION} (optional)`} className='flex flex-col gap-2'>
      <span aria-hidden className={`text-xs font-jetbrains-mono font-extralight ${style.question}`}>
        {HEARD_FROM_QUESTION} <span className={style.optional}>(optional)</span>
      </span>
      <div className='flex flex-wrap gap-1.5'>
        {HEARD_FROM.map(option => (
          <button
            key={option.value}
            type='button'
            aria-pressed={option.value === value}
            onClick={() => onChange(option.value === value ? '' : option.value)}
            className={`cursor-pointer rounded-full font-jetbrains-mono transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${style.pill} ${option.value === value ? style.on : style.off}`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  )
}
