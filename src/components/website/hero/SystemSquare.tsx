import { PixelLoader } from '@/components/app/JumpstartKey'

// A small black square with rounded corners and a fine grain on it, in the style of the app's system
// card: the system core's animated gold squares in the top left corner, the number of connections at
// the top right, and the system's type and name at the bottom.

// A fine grain (a small noise picture, tiled), as on the black hero.
const NOISE = `url("data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>",
)}")`

// `wide` makes it a short, wide box instead of a square: the animation sits next to the words (no number
// of connections).
export default function SystemSquare({ wide = false, className = '' }: { wide?: boolean; className?: string }) {
  return (
    <div className={`relative ${wide ? 'h-20 w-72' : 'aspect-square w-48'} overflow-hidden rounded-2xl bg-black ${className}`}>
      {/* the grain */}
      <div className='pointer-events-none absolute inset-0 opacity-[0.16] mix-blend-screen' style={{ backgroundImage: NOISE, backgroundSize: '220px 220px' }} aria-hidden='true' />

      {wide ? (
        <div className='absolute inset-0 flex items-center gap-4 px-5'>
          <PixelLoader />
          <div>
            <p className='text-xs font-outfit text-yellow-400'>System creation</p>
            <p className='text-xl font-outfit text-white'>Payday System</p>
          </div>
        </div>
      ) : (
        <>
        {/* the animated gold squares, top left */}
        <div className='absolute left-5 top-5'>
          <PixelLoader />
        </div>

        {/* the number of connections, top right */}
        <div className='absolute right-5 top-5 flex flex-col items-end'>
          <p className='text-xs font-outfit text-gray-500'>Connected</p>
          <p className='text-xl font-sans-flex text-white'>04</p>
        </div>

        {/* the type and the name, bottom */}
        <div className='absolute inset-x-5 bottom-5'>
          <p className='text-xs font-outfit text-yellow-400'>System creation</p>
          <p className='text-xl font-outfit text-white'>Daily System</p>
        </div>
        </>
      )}
    </div>
  )
}
