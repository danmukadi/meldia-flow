import NavParts from './NavParts'
import ScrollBar from './ScrollBar'

// The bar above the hero's panel, drawn in toward the middle of the page. Once it has scrolled away, the full-width one
// takes over (ScrollBar.tsx).
export default function TopBar() {
  return (
    <>
      <header className='mx-auto flex h-16 w-full max-w-[60rem] shrink-0 items-center justify-between font-geist-mono text-sm text-[#08213D] lg:px-4'>
        <NavParts />
      </header>
      <ScrollBar />
    </>
  )
}
