'use client'
import React from 'react'
import { MOVES, STIR, type Face, type MoveName, type Part, type Track } from './sterlingMoves'

// Sterling: Meldia Flow's mascot. A blue block with a gold tie and two white pill eyes, a little thick and turned at an angle, all in
// one color with no shading. He breathes and blinks, and his eyes roll around his front. Clicking him makes him hop and
// smile (^ ^) for a moment (asleep, he only stirs). His other moves are in sterlingMoves.ts: play one through his ref
// (sterling.current.play('flip')), or as he appears with `arrive`. His looping animations (mascot-*) are in globals.css.
// Goldie.tsx works the same way: she was Flow's mascot before him, is kept for Meldia Afford, and is still on the footer's
// coin, which leads to Meldia.

// Where he can look, in degrees turned from facing straight ahead. His front is treated as a ball: the eyes sit on its
// surface, so they roll across it and get narrower toward the edge. Never far down: his tie is there.
const LOOKS = [
    { turn: 26, tilt: -20 }, // up-right
    { turn: 0, tilt: 0 }, // straight ahead
    { turn: -26, tilt: -20 }, // up-left
    { turn: 36, tilt: 0 }, // right
    { turn: -24, tilt: 6 }, // down-left
    { turn: 24, tilt: 6 }, // down-right
    { turn: -36, tilt: 0 }, // left
]
const LOWEST = 8
const BALL = 62 // radius the eyes roll on
const EYE_APART = 11 // degrees each eye sits from the middle of his gaze

function onBall(turn: number, tilt: number) {
    const a = (turn * Math.PI) / 180
    const b = (tilt * Math.PI) / 180
    return {
        x: (BALL * Math.sin(a) * Math.cos(b)).toFixed(1),
        y: (BALL * Math.sin(b)).toFixed(1),
        squeeze: `${Math.cos(a).toFixed(3)}, ${Math.cos(b).toFixed(3)}`,
    }
}

// Sideways and up-down run on different curves, so a diagonal look bends like something rolling.
const ROLL = 'transform 900ms cubic-bezier(0.65, 0, 0.35, 1)'
const ROLL_UPDOWN = 'transform 900ms cubic-bezier(0.4, 0, 0.1, 1)'

// Thinking: his gaze goes round in a circle, a step at a time (steady speed, so the steps join up)
const THINK_STEP_MS = 180
const THINK_LOOKS = Array.from({ length: 8 }, (_, i) => ({
    turn: 24 * Math.cos((i * Math.PI) / 4),
    tilt: -6 + 14 * Math.sin((i * Math.PI) / 4),
}))
const THINK_ROLL = `transform ${THINK_STEP_MS}ms linear`
const GAZE_LEFT = { turn: -36, tilt: 0 }
const ASLEEP_LOOK = { turn: 0, tilt: 0 }

// Watching the mouse: how near it has to come (px past his edge), and how quickly his eyes follow it
const NOTICE = 140
const FOLLOW = 'transform 160ms ease-out'

export interface SterlingHandle {
    play: (name: MoveName) => void
    rest: () => void // stop whatever he's doing
}

// The look of one eye. Closed eyes curve up when happy and down when asleep.
function Eye({ face, blinking }: { face: Face; blinking: boolean }) {
    if (face === 'happy' || face === 'asleep')
        return (
            <svg width='15' height='10' viewBox='-1 -0.5 15 10' fill='none' stroke='#fff' strokeWidth='4' strokeLinecap='round'>
                <path d={face === 'happy' ? 'M2 7C3.5 1 9.5 1 11 7' : 'M2 2.5C3.5 7.5 9.5 7.5 11 2.5'} />
            </svg>
        )
    const [width, height] = face === 'wide' ? [14, 32] : blinking ? [12, 4] : [12, 26]
    return <div data-eye className='shrink-0 rounded-full bg-white' style={{ width, height }}></div>
}

const BASE_SIZE = 160

const GOLD = '#FFC700'
const KNOT = '#E0A800' // the knot, a shade darker

// Drawn around 0,0, the top of its knot, which it swings from
function Tie() {
    return (
        <g strokeWidth={5} strokeLinejoin='round'>
            <path d='M-4 13L4 13L11 34L0 44L-11 34Z' fill={GOLD} stroke={GOLD} />
            <path d='M-7 1L7 1L4 11L-4 11Z' fill={KNOT} stroke={KNOT} />
        </g>
    )
}

// The block: 154px across and 30px thick, in the middle of the 160px box. Its front (which has his face on it) comes
// THICK / 2 toward you; these are the other five sides, each a flat square or strip turned into place.
const WIDE = 154
const THICK = 30
const SIDE = '#0E77FD' // the front's #0D6EFD as it looks with its grain on, so every side matches
const SIDES = [
    { width: WIDE, transform: `translateZ(${-THICK / 2}px)`, height: WIDE }, // back
    { width: THICK, transform: `rotateY(90deg) translateZ(${WIDE / 2}px)`, height: WIDE },
    { width: THICK, transform: `rotateY(-90deg) translateZ(${WIDE / 2}px)`, height: WIDE },
    { width: WIDE, transform: `rotateX(90deg) translateZ(${WIDE / 2}px)`, height: THICK },
    { width: WIDE, transform: `rotateX(-90deg) translateZ(${WIDE / 2}px)`, height: THICK },
]
// How he's turned (a little smaller, so his corners stay in the box). He faces right, or left when that's where he's looking.
const angle = (left: boolean) => `scale(0.93) rotateX(-14deg) rotateY(${left ? -28 : 28}deg)`
const SOLID = { transformStyle: 'preserve-3d' } as const

interface SterlingProps {
    size?: number // rendered size in px: he's drawn at 160px and scaled, so everything keeps its proportions
    gaze?: 'left' // keep looking one way instead of around: he's looking at something
    thinking?: boolean // think for as long as this is on
    watchful?: boolean // his eyes follow the mouse while it's close to him
    arrive?: MoveName // a move to make once, just after he appears
    ref?: React.Ref<SterlingHandle>
}

export default function Sterling({ size = BASE_SIZE, gaze, thinking: toldToThink = false, watchful = false, arrive, ref }: SterlingProps) {
    const [spot, setSpot] = React.useState(0)
    const [blinking, setBlinking] = React.useState(false)
    const [mood, setFace] = React.useState<Face>('open')
    const face = toldToThink ? 'thinking' : mood
    const [thinkStep, setThinkStep] = React.useState(0)
    const faceTimeout = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
    const [mouse, setMouse] = React.useState<{ turn: number; tilt: number } | null>(null) // where the mouse is, while it's close
    const box = React.useRef<HTMLDivElement>(null)
    const body = React.useRef<HTMLDivElement>(null)
    const turn = React.useRef<HTMLDivElement>(null)
    const tie = React.useRef<SVGSVGElement>(null)
    const running = React.useRef<Animation[]>([])

    // Stop every move, gliding each part home from wherever it was so nothing snaps.
    const settle = () => {
        const parts = [body.current, turn.current, tie.current].filter((el) => el !== null)
        const from = parts.map((el) => getComputedStyle(el).transform)
        running.current.forEach((animation) => animation.cancel())
        running.current = parts.flatMap((el, i) =>
            from[i] === 'none' ? [] : [el.animate([{ transform: from[i] }, { transform: 'none' }], { duration: 200, easing: 'ease-out' })]
        )
    }

    const rest = () => {
        clearTimeout(faceTimeout.current)
        settle()
        setFace('open')
    }

    const run = (tracks: Track[]) => {
        // with motion turned down, only his face changes
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
        const parts: Record<Part, Element | null> = { body: body.current, turn: turn.current, tie: tie.current }
        // `add` lets a new move start while the last one is still gliding home
        for (const { part, frames, timing } of tracks) {
            const animation = parts[part]?.animate(frames, { ...timing, composite: 'add' })
            if (animation) running.current.push(animation)
        }
    }

    const play = (name: MoveName) => {
        const move = MOVES[name]
        clearTimeout(faceTimeout.current)
        settle()
        setFace(move.face)
        if ('faceMs' in move) faceTimeout.current = setTimeout(() => setFace('open'), move.faceMs)
        run(move.tracks)
    }

    // Clicking him makes him hop; asleep, he only stirs.
    const poke = () => {
        if (face !== 'asleep') return play('hop')
        const stirring = turn.current?.getAnimations().some((animation) => animation.playState === 'running')
        if (!stirring) run(STIR)
    }

    React.useImperativeHandle(ref, () => ({ play, rest }))

    const playArrival = React.useEffectEvent(() => { if (arrive) play(arrive) })
    React.useEffect(() => {
        const timeout = setTimeout(playArrival, 450)
        return () => clearTimeout(timeout)
    }, [])

    React.useEffect(() => () => clearTimeout(faceTimeout.current), [])

    React.useEffect(() => {
        if (face !== 'thinking' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
        const interval = setInterval(() => setThinkStep((step) => (step + 1) % THINK_LOOKS.length), THINK_STEP_MS)
        return () => clearInterval(interval)
    }, [face])

    // Blink every 2-5s, held shut for a moment.
    React.useEffect(() => {
        let timeout: ReturnType<typeof setTimeout>
        const scheduleBlink = () => {
            timeout = setTimeout(() => {
                setBlinking(true)
                timeout = setTimeout(() => {
                    setBlinking(false)
                    scheduleBlink()
                }, 120)
            }, 2000 + Math.random() * 3000)
        }
        scheduleBlink()
        return () => clearTimeout(timeout)
    }, [])

    // Roll the eyes to a different spot every 3-6s.
    React.useEffect(() => {
        let timeout: ReturnType<typeof setTimeout>
        const scheduleMove = () => {
            timeout = setTimeout(() => {
                setSpot((prev) => {
                    let next = prev
                    while (next === prev) next = Math.floor(Math.random() * LOOKS.length)
                    return next
                })
                scheduleMove()
            }, 3000 + Math.random() * 3000)
        }
        scheduleMove()
        return () => clearTimeout(timeout)
    }, [])

    // Measured from his box, which stays put while he hops. Right on top of him, he looks straight ahead.
    React.useEffect(() => {
        if (!watchful || matchMedia('(prefers-reduced-motion: reduce)').matches) return
        const lose = () => setMouse(null)
        const watch = (e: PointerEvent) => {
            const rect = box.current?.getBoundingClientRect()
            if (!rect || e.pointerType === 'touch') return
            const x = e.clientX - (rect.left + rect.width / 2)
            const y = e.clientY - (rect.top + rect.height / 2)
            const away = Math.hypot(x, y)
            if (away > rect.width / 2 + NOTICE) return lose()
            const reach = Math.max(away, rect.width / 2) // his eyes are as far round as they go once it's past his edge
            setMouse({ turn: (36 * x) / reach, tilt: Math.min(LOWEST, (24 * y) / reach) })
        }
        window.addEventListener('pointermove', watch, { passive: true })
        document.documentElement.addEventListener('pointerleave', lose)
        return () => {
            window.removeEventListener('pointermove', watch)
            document.documentElement.removeEventListener('pointerleave', lose)
        }
    }, [watchful])

    const thinking = face === 'thinking'
    const following = watchful && mouse !== null && !thinking && face !== 'asleep'
    const look = thinking ? THINK_LOOKS[thinkStep] : face === 'asleep' ? ASLEEP_LOOK : following ? mouse : gaze ? GAZE_LEFT : LOOKS[spot]
    const across = thinking ? THINK_ROLL : following ? FOLLOW : ROLL
    const upDown = thinking ? THINK_ROLL : following ? FOLLOW : ROLL_UPDOWN

    return (
        // Outer box takes up `size` in layout; the 160px drawing inside is scaled to fit.
        <div ref={box} style={{ width: size, height: size }}>
        <div style={{ width: BASE_SIZE, height: BASE_SIZE, transform: `scale(${size / BASE_SIZE})`, transformOrigin: '0 0' }}>
        <div style={{ ...SOLID, transform: angle(gaze === 'left') }}>
        {/* Three nested layers so the transforms don't fight, all inside the angle he's turned at, so he moves as a
            solid thing: body (jump + squash) > turn (tumble, spin) > breathe (idle scale). */}
        <div
            ref={body}
            onClick={poke}
            className='relative w-40 h-40 origin-bottom cursor-pointer select-none'
            style={SOLID}
        >
            <div ref={turn} className='w-full h-full' style={SOLID}>
                <div
                    className='relative w-full h-full'
                    style={{ ...SOLID, animation: 'mascot-breathe 3s ease-in-out infinite', transformOrigin: '50% 100%' }}
                >
                    {SIDES.map(({ width, height, transform }) => (
                        <div key={transform} className='absolute' style={{ width, height, left: 80 - width / 2, top: 80 - height / 2, background: SIDE, transform }}></div>
                    ))}
                    {/* His front, and everything on it */}
                    <div className='absolute inset-0' style={{ transform: `translateZ(${THICK / 2}px)` }}>
                    <div className='absolute inset-[3px] bg-blue'>
                        <div className='mascot-noise'></div>
                    </div>
                    <svg ref={tie} className='pointer-events-none absolute origin-top-left overflow-visible' width={1} height={1} style={{ left: 80, top: 101 }}>
                        <Tie />
                    </svg>
                    {/* Eyes: two white pills, close together, each rolling on the ball. When happy they become
                        closed, curved ^ ^ eyes wherever they are. */}
                    {[-EYE_APART, EYE_APART].map((side) => {
                        const { x, y, squeeze } = onBall(look.turn + side * (face === 'wide' ? 1.2 : 1), look.tilt)
                        return (
                            <div key={side} className='pointer-events-none absolute left-1/2 top-[71px] motion-reduce:transition-none!' style={{ transform: `translateX(${x}px)`, transition: across }}>
                                <div className='motion-reduce:transition-none!' style={{ transform: `translateY(${y}px)`, transition: upDown }}>
                                    <div className='absolute -left-3 -top-3 flex h-6 w-6 items-center justify-center motion-reduce:transition-none!' style={{ transform: `scale(${squeeze})`, transition: across }}>
                                        <Eye face={face} blinking={blinking} />
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                    {/* Thinking: dots rise off his top corner, one after another */}
                    {thinking && [0, 1, 2].map((i) => (
                        <div key={i} aria-hidden className='mascot-dot pointer-events-none absolute rounded-full bg-blue' style={{ width: 8 + i * 4, height: 8 + i * 4, left: 148 + i * 16, top: -8 - i * 13, animationDelay: `${i * 0.2}s` }}></div>
                    ))}
                    {face === 'asleep' && (
                        <div aria-hidden className='pointer-events-none absolute left-[146px] -top-1 font-jetbrains-mono text-xl font-bold leading-none text-mygold'>
                            {[0, 1.2, 2.4].map((delay) => (
                                <span key={delay} className='mascot-z absolute' style={{ animationDelay: `${delay}s` }}>z</span>
                            ))}
                        </div>
                    )}
                    </div>
                </div>
            </div>
        </div>
        </div>
        </div>
        </div>
    )
}
