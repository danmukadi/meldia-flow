// Sterling's moves (Sterling.tsx). Each one animates up to three parts of him, on top of the breathing and eye rolling he
// always does:
//   body = squash, stretch and jumps, from the floor under him   turn = tumbling and spinning, around his middle
//   tie  = the tie swinging from its knot
// `face` is the look he wears meanwhile, for `faceMs`. Moves that hold (think, sleep) go on until told to stop.

export type Part = 'body' | 'turn' | 'tie'
export type Face = 'open' | 'happy' | 'wide' | 'thinking' | 'asleep'

export interface Track {
  part: Part
  frames: Keyframe[]
  timing: KeyframeAnimationOptions
}
interface Move {
  face: Face
  faceMs?: number
  tracks: Track[]
}

const UP = 'cubic-bezier(0.2, 0.7, 0.4, 1)' // slowing toward the top of a jump
const DOWN = 'cubic-bezier(0.6, 0, 0.8, 0.4)' // speeding up on the way down

const swing = (delay: number, size = 1): Track => ({
  part: 'tie',
  frames: [0, -20, 15, -9, 4, 0].map((deg) => ({ transform: `rotate(${deg * size}deg)` })),
  timing: { duration: 750, delay, easing: 'ease-in-out' },
})

const at = (offset: number, y: number, wide: number, tall: number, easing = 'ease-in-out'): Keyframe => ({
  offset,
  easing,
  transform: `translateY(${y}px) scale(${wide}, ${tall})`,
})

// He's square, so he doesn't roll: he tips over his bottom corner onto his side, stops, and tips back.
const HALF = 77
const tipped = (offset: number, deg: number): Keyframe => {
  const a = (deg * Math.PI) / 180
  const along = HALF * (1 - Math.cos(a) + Math.sin(a))
  const lift = HALF * (Math.cos(a) + Math.sin(a) - 1)
  return { offset, transform: `translate(${along.toFixed(1)}px, ${(-lift).toFixed(1)}px) rotate(${deg.toFixed(1)}deg)` }
}
// slow up to the balancing point, fast down the other side
const tip = (from: number, to: number, start: number, end: number) =>
  Array.from({ length: 19 }, (_, i) => {
    const t = i / 18
    const eased = t < 0.6 ? 0.5 * (1 - (1 - t / 0.6) ** 2) : 0.5 + 0.5 * ((t - 0.6) / 0.4) ** 2
    return tipped(start + (end - start) * t, from + (to - from) * eased)
  })

export const MOVES = {
  hop: {
    face: 'happy',
    faceMs: 1600,
    tracks: [
      { part: 'body', frames: [at(0, 0, 1, 1), at(0.15, 0, 1.08, 0.9, UP), at(0.4, -36, 0.94, 1.06, DOWN), at(0.62, 0, 1, 1), at(0.74, 0, 1.1, 0.88), at(0.88, 0, 0.97, 1.03), at(1, 0, 1, 1)], timing: { duration: 700 } },
      swing(380),
    ],
  },
  flip: {
    face: 'wide',
    faceMs: 760,
    tracks: [
      { part: 'body', frames: [at(0, 0, 1, 1), at(0.14, 0, 1.1, 0.86, UP), at(0.4, -110, 0.97, 1.04, DOWN), at(0.66, 0, 1, 1), at(0.76, 0, 1.12, 0.86), at(0.88, 0, 0.97, 1.03), at(1, 0, 1, 1)], timing: { duration: 1150 } },
      { part: 'turn', frames: [{ offset: 0, transform: 'rotateY(0deg)' }, { offset: 0.16, transform: 'rotateY(0deg)' }, { offset: 0.66, transform: 'rotateY(720deg)' }, { offset: 1, transform: 'rotateY(720deg)' }], timing: { duration: 1150 } },
      swing(740),
    ],
  },
  tumble: {
    face: 'wide',
    faceMs: 2300,
    tracks: [
      { part: 'turn', frames: [...tip(0, 90, 0, 0.32), ...tip(90, 0, 0.68, 1)], timing: { duration: 2300 } },
      swing(740),
      swing(2280, 0.7),
    ],
  },
  dance: {
    face: 'happy',
    faceMs: 2400,
    tracks: [
      {
        part: 'body',
        // four steps side to side, with a little lift between each
        frames: [0, -1, 1, -1, 1, 0].flatMap((side, i, all): Keyframe[] => {
          const step: Keyframe = { offset: i / 5, easing: 'ease-out', transform: `translate(${side * 12}px, 0px) rotate(${side * 7}deg) scale(${side ? '1.03, 0.96' : '1, 1'})` }
          if (i === all.length - 1) return [step]
          return [step, { offset: (i + 0.5) / 5, easing: 'ease-in', transform: `translate(${(side + all[i + 1]) * 6}px, -12px) rotate(0deg) scale(0.98, 1.03)` }]
        }),
        timing: { duration: 2400 },
      },
      { part: 'tie', frames: [0, 16, -16, 16, -16, 0].map((deg) => ({ transform: `rotate(${deg}deg)` })), timing: { duration: 2400, easing: 'ease-in-out' } },
    ],
  },
  surprise: {
    face: 'wide',
    faceMs: 1300,
    tracks: [
      { part: 'body', frames: [at(0, 0, 1, 1, UP), at(0.22, -22, 0.92, 1.12, DOWN), at(0.45, 0, 1.06, 0.94), at(0.7, 0, 0.98, 1.02), at(1, 0, 1, 1)], timing: { duration: 600 } },
      { part: 'tie', frames: [0, -70, 12, -5, 0].map((deg) => ({ transform: `rotate(${deg}deg)` })), timing: { duration: 800, easing: 'ease-out' } },
    ],
  },
  think: { face: 'thinking', tracks: [] },
  sleep: {
    face: 'asleep',
    tracks: [{ part: 'body', frames: [at(0, 0, 1, 1), at(0.5, 0, 1.05, 0.93), at(1, 0, 1, 1)], timing: { duration: 4200, iterations: Infinity } }],
  },
} satisfies Record<string, Move>

// Poked while asleep: he stirs a little and sleeps on.
export const STIR: Track[] = [
  { part: 'turn', frames: [0, -4, 3, -2, 0].map((deg) => ({ transform: `rotate(${deg}deg)` })), timing: { duration: 700, easing: 'ease-in-out' } },
  swing(60, 0.5),
]

export type MoveName = keyof typeof MOVES
