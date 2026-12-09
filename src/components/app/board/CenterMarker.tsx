'use client'

// The middle of the whole space, where things start: an 8-bit plus of small
// gray squares that sits under everything.

interface CenterMarkerProps {
  x: number
  y: number
}

export default function CenterMarker({ x, y }: CenterMarkerProps) {
  return (
    <div
      className="absolute grid -translate-x-1/2 -translate-y-1/2"
      style={{ left: x, top: y, gridTemplateColumns: 'repeat(5, 8px)', gap: 2 }}
      aria-hidden="true"
    >
      {Array.from({ length: 25 }, (_, i) => {
        const r = Math.floor(i / 5), c = i % 5;
        const on = r === 2 || c === 2;
        return <span key={i} className={on ? (r === 2 && c === 2 ? 'bg-gray-500' : 'bg-gray-300 dark:bg-gray-700') : ''} style={{ width: 8, height: 8 }} />;
      })}
    </div>
  )
}
