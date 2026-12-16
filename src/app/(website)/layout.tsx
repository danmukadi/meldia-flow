import HomeTheme from '@/components/website/HomeTheme'
import HeroNav from '@/components/website/hero/HeroNav'
import HomeFooter from '@/components/website/sections/HomeFooter'

// The website's other pages (privacy, terms, reset password), in the homepage's look: its navbar, its two
// lines down the page at the margins, and its footer. The homepage itself is src/app/page.tsx.
export default function WebsiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <HomeTheme>
      <div className='flex min-h-screen flex-col bg-white dark:bg-black'>
        <div className='relative flex flex-1 flex-col'>
          <HeroNav from='/' />
          <div className='absolute inset-x-0 top-[4.5rem] h-px bg-gray-200 dark:bg-gray-600' aria-hidden='true' />
          <div className='absolute inset-y-0 left-(--page-margin) w-px bg-gray-200 dark:bg-gray-600' aria-hidden='true' />
          <div className='absolute inset-y-0 right-(--page-margin) w-px bg-gray-200 dark:bg-gray-600' aria-hidden='true' />
          <main className='relative flex flex-1 flex-col'>{children}</main>
          <div className='absolute inset-x-0 bottom-0 h-px bg-gray-200 dark:bg-gray-600' aria-hidden='true' />
          <span className='absolute bottom-0 left-(--page-margin) z-10 h-2 w-2 -translate-x-1/2 translate-y-1/2 border border-gray-400 bg-white dark:border-gray-500 dark:bg-black' aria-hidden='true' />
          <span className='absolute bottom-0 right-(--page-margin) z-10 h-2 w-2 translate-x-1/2 translate-y-1/2 border border-gray-400 bg-white dark:border-gray-500 dark:bg-black' aria-hidden='true' />
        </div>
        <HomeFooter from='/' />
      </div>
    </HomeTheme>
  )
}
