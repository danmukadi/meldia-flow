// Goldie's moves (Goldie.tsx). Each one animates up to three parts of her, on top of the breathing and eye rolling she always does:
//   body = squash, stretch and jumps, from the floor under her   turn = rolling and spinning, around her middle
//   bow  = the ribbon flopping around its knot
// `face` is the look she wears meanwhile, for `faceMs`. Moves that hold (think, sleep) go on until told to stop.

export type Part = 'body' | 'turn' | 'bow'
export type Face = 'open' | 'happy' | 'wide' | 'thinking' | 'asleep'

export interface Track {
    part: Part
    frames: Keyframe[]
    timing: KeyframeAnimationOptions
}
interface Move {
    face: Face
    faceMs?: number // left out = holds
    tracks: Track[]
}

const IN_OUT = 'cubic-bezier(0.65, 0, 0.35, 1)'
const UP = 'cubic-bezier(0.2, 0.7, 0.4, 1)' // slowing toward the top of a jump
const DOWN = 'cubic-bezier(0.6, 0, 0.8, 0.4)' // speeding up on the way down

const flop = (delay: number): Track => ({
    part: 'bow',
    frames: [0, -16, 13, -8, 4, 0].map((deg) => ({ transform: `rotate(${deg}deg)` })),
    timing: { duration: 650, delay, easing: 'ease-in-out' },
})

const at = (offset: number, y: number, wide: number, tall: number, easing = 'ease-in-out'): Keyframe => ({
    offset,
    easing,
    transform: `translateY(${y}px) scale(${wide}, ${tall})`,
})

// Rolling on the floor: she turns exactly as far as a coin her size would over that distance.
const rolled = (offset: number, x: number): Keyframe => ({
    offset,
    easing: IN_OUT,
    transform: `translateX(${x}px) rotate(${((x / 78) * 180) / Math.PI}deg)`,
})

export const MOVES = {
    hop: {
        face: 'happy',
        faceMs: 1600,
        tracks: [
            { part: 'body', frames: [at(0, 0, 1, 1), at(0.15, 0, 1.08, 0.9, UP), at(0.4, -36, 0.94, 1.06, DOWN), at(0.62, 0, 1, 1), at(0.74, 0, 1.1, 0.88), at(0.88, 0, 0.97, 1.03), at(1, 0, 1, 1)], timing: { duration: 700 } },
            { part: 'turn', frames: [0, -8, 7, -5, 4, -2, 0].map((deg) => ({ transform: `rotate(${deg}deg)` })), timing: { duration: 500, delay: 450, easing: 'ease-in-out' } },
            flop(420),
        ],
    },
    roll: {
        face: 'open',
        faceMs: 2400,
        tracks: [{ part: 'turn', frames: [rolled(0, 0), rolled(0.32, 120), rolled(0.7, -70), rolled(0.88, 18), rolled(1, 0)], timing: { duration: 2400 } }, flop(2000)],
    },
    flip: {
        face: 'wide',
        faceMs: 760,
        tracks: [
            { part: 'body', frames: [at(0, 0, 1, 1), at(0.14, 0, 1.1, 0.86, UP), at(0.4, -110, 0.97, 1.04, DOWN), at(0.66, 0, 1, 1), at(0.76, 0, 1.12, 0.86), at(0.88, 0, 0.97, 1.03), at(1, 0, 1, 1)], timing: { duration: 1150 } },
            { part: 'turn', frames: [{ offset: 0, transform: 'rotateY(0deg)' }, { offset: 0.16, transform: 'rotateY(0deg)' }, { offset: 0.66, transform: 'rotateY(720deg)' }, { offset: 1, transform: 'rotateY(720deg)' }], timing: { duration: 1150 } },
            flop(740),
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
                    const lean = { offset: i / 5, easing: 'ease-out', transform: `translate(${side * 12}px, 0px) rotate(${side * 9}deg) scale(1.03, 0.96)` }
                    if (side === 0) lean.transform = 'translate(0px, 0px) rotate(0deg) scale(1, 1)'
                    if (i === all.length - 1) return [lean]
                    const middle = ((side + all[i + 1]) / 2) * 12
                    return [lean, { offset: (i + 0.5) / 5, easing: 'ease-in', transform: `translate(${middle}px, -12px) rotate(0deg) scale(0.98, 1.03)` }]
                }),
                timing: { duration: 2400 },
            },
            { part: 'bow', frames: [0, 12, -12, 12, -12, 0].map((deg) => ({ transform: `rotate(${deg}deg)` })), timing: { duration: 2400, easing: 'ease-in-out' } },
        ],
    },
    surprise: {
        face: 'wide',
        faceMs: 1300,
        tracks: [
            { part: 'body', frames: [at(0, 0, 1, 1, UP), at(0.22, -22, 0.92, 1.12, DOWN), at(0.45, 0, 1.06, 0.94), at(0.7, 0, 0.98, 1.02), at(1, 0, 1, 1)], timing: { duration: 600 } },
            { part: 'bow', frames: [{ transform: 'translateY(0px) scale(1)' }, { transform: 'translateY(-12px) scale(1.25)', offset: 0.3 }, { transform: 'translateY(2px) scale(0.95)', offset: 0.65 }, { transform: 'translateY(0px) scale(1)' }], timing: { duration: 600, easing: 'ease-out' } },
        ],
    },
    think: { face: 'thinking', tracks: [] },
    sleep: {
        face: 'asleep',
        tracks: [{ part: 'body', frames: [at(0, 0, 1, 1), at(0.5, 0, 1.05, 0.93), at(1, 0, 1, 1)], timing: { duration: 4200, iterations: Infinity } }],
    },
} satisfies Record<string, Move>

// Poked while asleep: she stirs a little and sleeps on.
export const STIR: Track[] = [
    { part: 'turn', frames: [0, -5, 4, -2, 0].map((deg) => ({ transform: `rotate(${deg}deg)` })), timing: { duration: 700, easing: 'ease-in-out' } },
    { part: 'bow', frames: [0, -8, 6, -3, 0].map((deg) => ({ transform: `rotate(${deg}deg)` })), timing: { duration: 800, delay: 60, easing: 'ease-in-out' } },
]

export type MoveName = keyof typeof MOVES
