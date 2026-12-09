'use client'

import { useEffect, useState, type ReactNode } from 'react';

// 8-bit loader: a 3x3 grid of touching gold squares. A lit "head" snakes
// down column 1, up column 2, down column 3, then back the same way, leaving
// a long dimming trail. Brightness changes in hard steps for the retro look.
const STEP_MS = 90;
const SQUARE = 8; // px, no gap between squares

// Grid cells are row-major (0-8). Snake down/up the columns, then reverse.
const FORWARD = [0, 3, 6, 7, 4, 1, 2, 5, 8];
const PATH = [...FORWARD, ...FORWARD.slice(1, -1).reverse()]; // 16 steps, ping-pong

// Brightness by how many steps ago the head was on a square (0 = head).
// Flat near the head so the first few squares glow almost as much as the head.
const TRAIL = [1, 0.92, 0.84, 0.72, 0.56, 0.4, 0.26];
const DIM = 0.18; // a touch higher so unlit squares still read on black

// Steps since the head last visited `cell`, at time `tick`.
function ageOf(cell: number, tick: number) {
  let best = Infinity;
  PATH.forEach((c, k) => {
    if (c !== cell) return;
    const age = (((tick - k) % PATH.length) + PATH.length) % PATH.length;
    best = Math.min(best, age);
  });
  return best;
}

export function PixelLoader() {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => setTick(t => t + 1), STEP_MS);
    return () => clearInterval(id);
  }, []);

  return (
    <div
      className='relative grid shrink-0'
      style={{ gridTemplateColumns: `repeat(3, ${SQUARE}px)` }}
      role='status'
      aria-label='Loading'
    >
      {/* Ambient gold halo behind the whole block, so it lights up the card around it */}
      <span
        className='pointer-events-none absolute -inset-4 rounded-full blur-md'
        style={{ background: 'radial-gradient(circle, rgba(250, 204, 21, 0.28) 0%, rgba(250, 204, 21, 0) 70%)' }}
      />
      {Array.from({ length: 9 }, (_, cell) => {
        const age = ageOf(cell, tick);
        const level = age < TRAIL.length ? TRAIL[age] : DIM;
        return (
          <span
            key={cell}
            className='relative'
            style={{
              width: SQUARE,
              height: SQUARE,
              // Brightness goes in the color's alpha, not `opacity`: opacity
              // would also dim the glow and wash it out.
              backgroundColor: `rgba(250, 204, 21, ${level})`,
              // illuminating glow: one wide soft bloom (no tight ring, which read
              // as a border around each square), fading down the trail
              boxShadow: level > DIM
                ? `0 0 ${16 + level * 12}px ${level * 2}px rgba(250, 204, 21, ${level * 0.75})`
                : 'none',
            }}
          />
        );
      })}
    </div>
  );
}

// Text cursor blink (hard on/off, like a terminal).
const CARET_CSS = `
@keyframes jumpstart-caret { 50% { opacity: 0; } }
.jumpstart-caret { animation: jumpstart-caret 1s steps(1, end) infinite; }
`;

// Jumpstart Key: the system creation component. Black card (thin dark
// border, rounded-xl), short, with the gold loader on the left and the
// system's name next to it, and the number of connected components on the far right.
// `editing`: the name is being typed in the Command Center right now, so show
// it live with a blinking cursor after it.
export default function JumpstartKey({
  systemName = 'Demo System',
  connectedCount = 0,
  editing = false,
  orb,
  orbSide = 'top',
}: { systemName?: string; connectedCount?: number; editing?: boolean; orb?: ReactNode; orbSide?: 'top' | 'right' | 'bottom' }) {
  return (
    <div className='card-grain relative flex items-center gap-5 bg-black border-gray-800 border-[0.5px] px-5 rounded-xl h-[5rem] w-[24rem] shadow-sm'>
      <PixelLoader />
      <div className='flex min-w-0 flex-col'>
        <p className='text-xs font-outfit text-yellow-400'>System creation</p>
        <p className='flex h-7 items-center text-xl font-outfit text-white'>
          <span className='truncate whitespace-pre'>{systemName}</span>
          {editing && (
            <>
              <style>{CARET_CSS}</style>
              <span className='jumpstart-caret ml-0.5 h-5 w-[2px] shrink-0 bg-white' />
            </>
          )}
        </p>
      </div>
      {/* A connector orb to pull a link from, on the card's edge (used on the homepage) */}
      {orb && (
        <div className={`absolute rounded-full bg-black ${orbSide === 'right' ? 'right-0 top-1/2 translate-x-1/2 -translate-y-1/2' : orbSide === 'bottom' ? 'bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2' : 'left-1/2 top-0 -translate-x-1/2 -translate-y-1/2'}`}>
          {orb}
        </div>
      )}
      {/* Number of connected components, far right */}
      <div className='ml-auto flex flex-col items-end'>
        <p className='text-xs font-outfit text-gray-500'>Connected</p>
        <p className='text-xl font-sans-flex text-white'>{String(connectedCount).padStart(2, '0')}</p>
      </div>
    </div>
  );
}
