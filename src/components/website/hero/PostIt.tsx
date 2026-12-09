// A sticky note: a yellow (or light green) square, tilted a little, with a soft shadow, a strip of tape on top and a
// line written on it, like something scribbled on a note and stuck to the screen.

// the paper colour, and which way the note leans
const COLORS = {
  yellow: { paper: 'bg-yellow-200', lean: '-rotate-3' },
  green: { paper: 'bg-green-200', lean: 'rotate-2' },
}

export default function PostIt({ children, color = 'yellow', className = '' }: { children: React.ReactNode; color?: keyof typeof COLORS; className?: string }) {
  return (
    <div className={`relative w-28 ${COLORS[color].lean} ${className}`}>
      {/* the tape */}
      <span className='absolute -top-1.5 left-1/2 h-3 w-9 -translate-x-1/2 rotate-2 bg-white/60 shadow-sm backdrop-blur-[1px]' aria-hidden='true' />
      <div
        className={`aspect-square ${COLORS[color].paper} p-3 pt-4 shadow-[0_6px_12px_rgba(0,0,0,0.14)]`}
        style={{ backgroundImage: 'linear-gradient(to bottom, rgba(255,255,255,0.35), rgba(0,0,0,0.04))' }}
      >
        <p className='text-sm font-outfit leading-snug text-gray-800'>{children}</p>
      </div>
    </div>
  )
}
