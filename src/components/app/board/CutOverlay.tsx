'use client'

import type { Connection, Point } from '@/lib/flow/types'

// Cut mode: dims everything, then redraws just the connection lines on top.
// Lines highlight on hover and are cut on click. Panning and zooming still
// work on the dimmed area (middle button to pan).

// Scissors cursor (white scissors with a dark outline, hotspot at the blades).
const SCISSORS_CURSOR = `url("data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='3.5' stroke-linecap='round'><circle cx='6' cy='18' r='3'/><circle cx='18' cy='18' r='3'/><path d='M8 16 L20 3 M16 16 L4 3'/><g stroke='white' stroke-width='1.6'><circle cx='6' cy='18' r='3'/><circle cx='18' cy='18' r='3'/><path d='M8 16 L20 3 M16 16 L4 3'/></g></svg>"
)}") 12 9, crosshair`

interface CutOverlayProps {
  connections: Connection[]
  connectionPath: (conn: Connection) => string
  hoveredCut: number | null
  setHoveredCut: React.Dispatch<React.SetStateAction<number | null>>
  cutConnection: (index: number) => void
  handleWheel: (e: React.WheelEvent) => void
  panOffset: Point
  zoom: number
}

export default function CutOverlay({ connections, connectionPath, hoveredCut, setHoveredCut, cutConnection, handleWheel, panOffset, zoom }: CutOverlayProps) {
  return (
    <>
      <div
        data-grid-surface
        className="absolute inset-0 bg-black/50"
        style={{ cursor: SCISSORS_CURSOR }}
        onWheel={handleWheel}
      />
      <div
        data-grid-surface
        className="absolute inset-0 pointer-events-none"
        style={{ transform: `translate(${panOffset.x}px, ${panOffset.y}px) scale(${zoom})`, transformOrigin: '0 0' }}
      >
        <svg className="absolute inset-0 overflow-visible" style={{ width: '100%', height: '100%' }}>
          {connections.map((conn, index) => {
            const d = connectionPath(conn);
            const hovered = hoveredCut === index;
            return (
              <g key={index}>
                <path
                  d={d}
                  fill="none"
                  stroke={hovered ? '#ffffff' : conn.color}
                  strokeWidth={hovered ? 5 : 3}
                  strokeLinecap="round"
                  strokeDasharray={hovered ? '10 8' : undefined}
                  style={{ filter: `drop-shadow(0 0 ${hovered ? 10 : 6}px ${conn.color})` }}
                />
                {/* wide invisible hit area so thin lines are easy to click */}
                <path
                  d={d}
                  fill="none"
                  stroke="transparent"
                  strokeWidth={24 / zoom}
                  className="pointer-events-auto"
                  style={{ cursor: SCISSORS_CURSOR }}
                  onMouseEnter={() => setHoveredCut(index)}
                  onMouseLeave={() => setHoveredCut(h => (h === index ? null : h))}
                  onClick={() => cutConnection(index)}
                />
              </g>
            );
          })}
        </svg>
      </div>
      {/* hint */}
      <div className="pointer-events-none absolute left-1/2 top-6 -translate-x-1/2 rounded-full bg-white/95 dark:bg-gray-900/95 px-4 py-2 text-xs font-jetbrains-mono text-gray-600 dark:text-gray-300 shadow-md">
        {connections.length ? 'Click a line to cut it · Esc to finish' : 'No links to cut · Esc to finish'}
      </div>
    </>
  )
}
