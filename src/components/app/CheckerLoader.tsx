'use client'

import { useEffect, useState } from 'react';

// 8-bit checker loader: a small checkered box of gray squares with a black
// square moving through it.
//   mode 'snake' (default): snakes row by row (left to right, then back).
//   mode 'plus': a plus shape shows in darker gray and the black square
//                traces around its outline (used while adding something).
//   mode 'diamond': a checkerboard diamond (5x5) with a gold dot glowing in
//                its center (used while the system is being analyzed).
// Options: `square` is the size of each square in px; `paused` freezes it; `glow`
// turns the moving square gold with a glow (the solutions on the Results tab
// freeze and glow gold while hovered); `travel` makes a square circle the
// diamond's edge (diamond only; by default just its gold dot glows, and with
// `travel` the gold dot is gone, leaving a plain checkerboard diamond).
const SIZE = 4; // 4x4 squares
const SQUARE = 3; // px
const GAP = 1; // px
const STEP_MS = 120;

// Snake order through the grid: row 0 left->right, row 1 right->left, ...
const SNAKE_PATH = Array.from({ length: SIZE }, (_, r) =>
  Array.from({ length: SIZE }, (_, c) => r * SIZE + (r % 2 === 0 ? c : SIZE - 1 - c))
).flat();

// Thick plus in the 4x4 grid: the middle two columns and middle two rows.
const PLUS_CELLS = new Set(
  Array.from({ length: SIZE * SIZE }, (_, i) => i).filter(i => {
    const r = Math.floor(i / SIZE), c = i % SIZE;
    return r === 1 || r === 2 || c === 1 || c === 2;
  })
);
// Clockwise around the plus's outer tips: top arm, right arm, bottom arm, left arm.
const PLUS_PATH = [1, 2, 7, 11, 14, 13, 8, 4];

// Diamond mode: 5x5 grid, cells with |dx| + |dy| <= 2 form the diamond.
const DIAMOND_SIZE = 5
const DIAMOND_CENTER = 12
// Clockwise around the diamond's edge, from the top.
const DIAMOND_PATH = [2, 8, 14, 18, 22, 16, 10, 6]

function DiamondLoader({ tick, square, glowing, travel, red, green }: { tick: number; square: number; glowing: boolean; travel: boolean; red: boolean; green: boolean }) {
  // the gold dot's glow breathes in and out (full while `glowing`)
  const glow = glowing ? 1 : (Math.sin(tick * 0.5) + 1) / 2
  return (
    <div
      className='grid shrink-0'
      style={{ gridTemplateColumns: `repeat(${DIAMOND_SIZE}, ${square}px)`, gap: GAP }}
      role='status'
      aria-label='Analyzing'
    >
      {Array.from({ length: DIAMOND_SIZE * DIAMOND_SIZE }, (_, cell) => {
        const r = Math.floor(cell / DIAMOND_SIZE), c = cell % DIAMOND_SIZE
        const inside = Math.abs(r - 2) + Math.abs(c - 2) <= 2
        if (!inside) return <span key={cell} style={{ width: square, height: square }} />
        if (cell === DIAMOND_CENTER && !travel) {
          return (
            <span
              key={cell}
              className={`relative z-10 ${red ? 'bg-red-500' : green ? 'bg-green-500' : 'bg-mygold'}`}
              style={{ width: square, height: square, boxShadow: `0 0 ${3 + glow * 5}px ${1 + glow}px ${red ? 'rgba(239, 68, 68' : green ? 'rgba(34, 197, 94' : 'rgba(255, 199, 0'}, ${0.5 + glow * 0.5})` }}
            />
          )
        }
        if (travel && cell === DIAMOND_PATH[tick % DIAMOND_PATH.length]) {
          return (
            <span
              key={cell}
              className={`relative z-10 ${red ? 'bg-red-500' : green ? 'bg-green-500' : glowing ? 'bg-mygold' : 'bg-black dark:bg-white'}`}
              style={{ width: square, height: square, ...(red ? { boxShadow: '0 0 6px 1px rgba(239, 68, 68, 0.8)' } : green ? { boxShadow: '0 0 6px 1px rgba(34, 197, 94, 0.8)' } : glowing ? { boxShadow: '0 0 8px 2px rgba(255, 199, 0, 0.9)' } : null) }}
            />
          )
        }
        return <span key={cell} className={(r + c) % 2 === 0 ? 'bg-gray-300 dark:bg-gray-700' : 'bg-gray-200 dark:bg-gray-800'} style={{ width: square, height: square }} />
      })}
    </div>
  )
}

export default function CheckerLoader({ mode = 'snake', square = SQUARE, paused = false, glow = false, travel = false, red = false, green = false }: {
  mode?: 'snake' | 'plus' | 'diamond'
  square?: number
  paused?: boolean
  glow?: boolean
  travel?: boolean
  red?: boolean // diamond only: the moving square (or the dot in the middle) is red instead of black / gold
  green?: boolean // diamond only: the same, in green (the income's colour)
}) {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => setTick(t => t + 1), STEP_MS);
    return () => clearInterval(id);
  }, [paused]);

  if (mode === 'diamond') return <DiamondLoader tick={tick} square={square} glowing={glow} travel={travel} red={red} green={green} />;

  const path = mode === 'plus' ? PLUS_PATH : SNAKE_PATH;
  const active = path[tick % path.length];

  return (
    <div
      className='grid shrink-0'
      style={{ gridTemplateColumns: `repeat(${SIZE}, ${square}px)`, gap: GAP }}
      role='status'
      aria-label={mode === 'plus' ? 'Thinking' : 'Loading'}
    >
      {Array.from({ length: SIZE * SIZE }, (_, cell) => {
        const checker = (Math.floor(cell / SIZE) + (cell % SIZE)) % 2 === 0;
        const color =
          cell === active ? (glow ? 'bg-mygold' : 'bg-black dark:bg-white')
          : mode === 'plus' ? (PLUS_CELLS.has(cell) ? 'bg-gray-400 dark:bg-gray-600' : 'bg-gray-200 dark:bg-gray-800')
          : checker ? 'bg-gray-300 dark:bg-gray-700' : 'bg-gray-200 dark:bg-gray-800';
        return (
          <span
            key={cell}
            className={`${color} ${cell === active && glow ? 'relative z-10' : ''}`}
            style={{ width: square, height: square, ...(cell === active && glow ? { boxShadow: '0 0 8px 2px rgba(255, 199, 0, 0.9)' } : null) }}
          />
        );
      })}
    </div>
  );
}
