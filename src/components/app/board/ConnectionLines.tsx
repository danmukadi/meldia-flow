'use client'

import type { Connection } from '@/lib/flow/types'

// The links between components: glowing curves, drawn under the cards.

interface ConnectionLinesProps {
  connections: Connection[]
  connectionPath: (conn: Connection) => string
}

export default function ConnectionLines({ connections, connectionPath }: ConnectionLinesProps) {
  return (
    <svg
      className="absolute inset-0 pointer-events-none"
      style={{
        width: '100%',
        height: '100%',
        overflow: 'visible'
      }}
    >

      {/* Render all connections */}
      {connections.map((conn, index) => {
        const d = connectionPath(conn);
        return (
          <path
            key={index}
            d={d}
            fill="none"
            stroke={conn.color}
            strokeWidth={3}
            strokeLinecap="round"
            style={{ filter: `drop-shadow(0 0 6px ${conn.color}99)` }}
          />
        );
      })}

    </svg>
  )
}
