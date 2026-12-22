import Link from 'next/link'
import EmailLinkForm from './EmailLinkForm'

// The app is for laptops and desktops: the grid needs the room, and a mouse or trackpad. Anything narrower than
// 1280px (the narrowest most laptops are), or touch-only (phones and tablets, a tablet held sideways too), sees a short message instead.
// It's done in CSS, so a window made narrow and wide again keeps what was on the screen.

export default function DesktopOnly({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className='flex min-h-screen flex-col items-center justify-center px-8 text-center xl:pointer-fine:hidden'>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src='/logo/meldia-flow-logo.svg' alt='Meldia Flow' className='h-10 w-auto' />
        <h1 className='mt-8 max-w-sm text-3xl font-outfit leading-tight text-black dark:text-gray-200'>Open Meldia Flow on a laptop or desktop.</h1>
        <p className='mt-4 max-w-sm text-sm font-light font-jetbrains-mono leading-relaxed text-gray-500 dark:text-gray-400'>
          Your board needs a bigger screen and a mouse or trackpad. On a laptop already? Make the window wider.
        </p>
        <EmailLinkForm />
        <Link href='/' className='mt-10 rounded-full border border-gray-300 px-6 py-3 text-base font-outfit text-gray-700 dark:border-gray-600 dark:text-gray-300'>
          Back to the homepage
        </Link>
      </div>
      <div className='hidden xl:pointer-fine:contents'>{children}</div>
    </>
  )
}
