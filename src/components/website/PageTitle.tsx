// The heading of a website page: the small gold square and label, with the title under it.
export default function PageTitle({ label, title }: { label: string; title: string }) {
  return (
    <>
      <div className='flex items-center gap-2.5'>
        <span className='h-2.5 w-2.5 bg-mygold' aria-hidden='true' />
        <p className='text-sm font-jetbrains-mono uppercase tracking-widest text-gray-500 dark:text-gray-400'>{label}</p>
      </div>
      <h1 className='mt-3 text-4xl font-outfit leading-[1.1] tracking-tight text-black dark:text-gray-200'>{title}</h1>
    </>
  )
}
