import Link from 'next/link'
import { Children, cloneElement, isValidElement } from 'react'

// Shared layout for /privacy and /terms. The date is the day the text was written
// against the app as it works now.
export const LEGAL_UPDATED = 'December 22, 2026'

const LINK =
  'font-normal text-black underline decoration-gray-300 underline-offset-4 transition-colors hover:decoration-black dark:text-gray-100 dark:decoration-gray-600 dark:hover:decoration-gray-200'

// A contact address only counts if it looks like an email. Anything else falls
// through to the in-app Feedback link, the same way Settings does.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Where refund requests go (named in the terms). The general contact address, if there is one, is separate.
export const REFUND_EMAIL = 'danmukadi@proton.me'

export function contactAddress(): string | null {
  const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() ?? ''
  return EMAIL.test(email) ? email : null
}

// the small squares where the margin lines cross a line (as on the homepage)
const SQUARE = 'absolute bottom-0 z-10 h-2 w-2 translate-y-1/2 border border-gray-400 bg-white dark:border-gray-500 dark:bg-black'
const SIDE = 'px-12 max-[769px]:px-6'

type SectionProps = { title: string; children: React.ReactNode; number?: number }

const anchor = (title: string) => title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

// The page: its title centred and closed off by a line, then between the margin lines the list of sections
// (left, staying on screen; left out at 1024px and below) and the sections themselves, numbered. Anything
// that isn't a LegalSection is the introduction.
export function LegalArticle({ title, children }: { title: string; children: React.ReactNode }) {
  const parts = Children.toArray(children)
  const isSection = (part: React.ReactNode): part is React.ReactElement<SectionProps> => isValidElement(part) && part.type === LegalSection
  const sections = parts.filter(isSection)
  const intro = parts.filter(part => !isSection(part))

  return (
    <article className='flex flex-1 flex-col text-base font-light font-outfit leading-relaxed text-gray-600 dark:text-gray-300'>
      <header className='relative flex flex-col items-center px-[calc(var(--page-margin)+3rem)] pb-20 pt-[11rem] text-center'>
        <div className='flex items-center gap-2.5'>
          <span className='h-2.5 w-2.5 bg-mygold' aria-hidden='true' />
          <p className='text-sm font-jetbrains-mono font-normal uppercase tracking-widest text-gray-500 dark:text-gray-400'>Legal</p>
        </div>
        <h1 className='mt-3 text-5xl font-normal leading-[1.1] tracking-tight text-black dark:text-gray-200 max-[651px]:text-4xl'>{title}</h1>
        <p className='mt-4 text-sm font-jetbrains-mono text-gray-500 dark:text-gray-400'>Last updated {LEGAL_UPDATED}</p>
        <div className='absolute inset-x-0 bottom-0 h-px bg-gray-200 dark:bg-gray-600' aria-hidden='true' />
        <span className={`${SQUARE} left-(--page-margin) -translate-x-1/2`} aria-hidden='true' />
        <span className={`${SQUARE} right-(--page-margin) translate-x-1/2`} aria-hidden='true' />
      </header>

      <div className='mx-(--page-margin) flex'>
        <nav aria-label='On this page' className='w-72 shrink-0 border-r border-gray-200 dark:border-gray-600 max-[1025px]:hidden'>
          <div className='sticky top-0 px-8 py-12'>
            <p className='text-xs font-jetbrains-mono uppercase tracking-widest text-gray-400 dark:text-gray-500'>On this page</p>
            <ol className='mt-5 flex flex-col gap-2.5'>
              {sections.map((section, i) => (
                <li key={section.props.title}>
                  <a href={`#${anchor(section.props.title)}`} className='flex gap-3 text-sm leading-snug text-gray-500 transition-colors hover:text-black dark:text-gray-400 dark:hover:text-white'>
                    <span className='font-jetbrains-mono text-xs leading-5 text-yellow-600 dark:text-yellow-400'>{String(i + 1).padStart(2, '0')}</span>
                    {section.props.title}
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </nav>

        <div className='min-w-0 flex-1 divide-y divide-gray-200 dark:divide-gray-600'>
          <div className={`${SIDE} py-12`}>
            <div className='max-w-2xl space-y-3 text-lg'>{intro}</div>
          </div>
          {sections.map((section, i) => cloneElement(section, { number: i + 1 }))}
        </div>
      </div>
    </article>
  )
}

export function LegalSection({ title, children, number }: SectionProps) {
  return (
    <section id={anchor(title)} className={`${SIDE} py-12`}>
      <div className='max-w-2xl'>
        <p className='text-xs font-jetbrains-mono text-yellow-600 dark:text-yellow-400' aria-hidden='true'>{String(number ?? 0).padStart(2, '0')}</p>
        <h2 className='mt-2 text-2xl font-normal tracking-tight text-black dark:text-gray-200'>{title}</h2>
        <div className='mt-4 space-y-4'>{children}</div>
      </div>
    </section>
  )
}

export function LegalList({ items }: { items: React.ReactNode[] }) {
  return (
    <ul className='list-disc space-y-2 pl-5 marker:text-gray-400'>
      {items.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>
  )
}

export function LegalLink({ href, children }: { href: string; children: React.ReactNode }) {
  if (href.startsWith('/')) {
    return (
      <Link href={href} className={LINK}>
        {children}
      </Link>
    )
  }
  return (
    <a href={href} className={LINK}>
      {children}
    </a>
  )
}

// `withAddress` ends where the email goes (include the trailing space). `withoutAddress`
// is the whole sentence when Settings has no contact email and people use in-app Feedback.
export function ContactAsk({
  email,
  withAddress,
  withoutAddress,
}: {
  email: string | null
  withAddress: string
  withoutAddress: string
}) {
  if (email) {
    return (
      <p>
        {withAddress}
        <LegalLink href={`mailto:${email}`}>{email}</LegalLink>.
      </p>
    )
  }
  return <p>{withoutAddress}</p>
}
