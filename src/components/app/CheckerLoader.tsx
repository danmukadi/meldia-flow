'use client'

import { useEffect, useState } from 'react';

// 8-bit checker loader: a small checkered box of gray squares with a black
// square moving through it.
//   mode 'snake' (default): snakes row by row (left to right, then back).
//   mode 'plus': a plus shape shows in darker gray and the black square
//                traces around its outline (used while adding something).
//   mode 'diamond': a checkerboard diamond (5x5) with a gold dot glowing in
//                its center (used while the system is being analyzed).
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

function DiamondLoader({ tick }: { tick: number }) {
  // the gold dot's glow breathes in and out
  const glow = (Math.sin(tick * 0.5) + 1) / 2
  return (
    <div
      className='grid shrink-0'
      style={{ gridTemplateColumns: `repeat(${DIAMOND_SIZE}, ${SQUARE}px)`, gap: GAP }}
      role='status'
      aria-label='Analyzing'
    >
      {Array.from({ length: DIAMOND_SIZE * DIAMOND_SIZE }, (_, cell) => {
        const r = Math.floor(cell / DIAMOND_SIZE), c = cell % DIAMOND_SIZE
        const inside = Math.abs(r - 2) + Math.abs(c - 2) <= 2
        if (!inside) return <span key={cell} style={{ width: SQUARE, height: SQUARE }} />
        if (cell === DIAMOND_CENTER) {
          return (
            <span
              key={cell}
              className='relative z-10 bg-mygold'
              style={{ width: SQUARE, height: SQUARE, boxShadow: `0 0 ${3 + glow * 5}px ${1 + glow}px rgba(255, 199, 0, ${0.5 + glow * 0.5})` }}
            />
          )
        }
        return <span key={cell} className={(r + c) % 2 === 0 ? 'bg-gray-300' : 'bg-gray-200'} style={{ width: SQUARE, height: SQUARE }} />
      })}
    </div>
  )
}

export default function CheckerLoader({ mode = 'snake' }: { mode?: 'snake' | 'plus' | 'diamond' }) {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => setTick(t => t + 1), STEP_MS);
    return () => clearInterval(id);
  }, []);

  if (mode === 'diamond') return <DiamondLoader tick={tick} />;

  const path = mode === 'plus' ? PLUS_PATH : SNAKE_PATH;
  const active = path[tick % path.length];

  return (
    <div
      className='grid shrink-0'
      style={{ gridTemplateColumns: `repeat(${SIZE}, ${SQUARE}px)`, gap: GAP }}
      role='status'
      aria-label={mode === 'plus' ? 'Thinking' : 'Loading'}
    >
      {Array.from({ length: SIZE * SIZE }, (_, cell) => {
        const checker = (Math.floor(cell / SIZE) + (cell % SIZE)) % 2 === 0;
        const color =
          cell === active ? 'bg-black'
          : mode === 'plus' ? (PLUS_CELLS.has(cell) ? 'bg-gray-400' : 'bg-gray-200')
          : checker ? 'bg-gray-300' : 'bg-gray-200';
        return <span key={cell} className={color} style={{ width: SQUARE, height: SQUARE }} />;
      })}
    </div>
  );
}
