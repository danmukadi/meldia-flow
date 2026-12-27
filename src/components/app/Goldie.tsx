'use client'
import React from 'react'
import { MOVES, STIR, type Face, type MoveName, type Part, type Track } from './goldieMoves'

// Goldie: Meldia's gold mascot (cheeky but sweet). A soft gold coin with a bumpy edge, two dark pill eyes and a blue
// ribbon on her top-left bump. She breathes and blinks, and her eyes roll around her body. Clicking her makes her hop
// and smile (^ ^) for a moment (asleep, she only stirs). Her other moves are in goldieMoves.ts: play one through her ref
// (goldie.current.play('roll')), or as she appears with `arrive`. Her looping animations (mascot-*) are in globals.css.
// She's also stamped on the footer's coin (website/home/coinArt.ts), drawn separately.

// Where she can look, in degrees turned from facing straight ahead. Her body is treated as a ball: the eyes
// sit on its surface, so they roll across it and get narrower toward the edge.
const LOOKS = [
    { turn: 24, tilt: -20 }, // up-right
    { turn: -20, tilt: -14 }, // up-left (a little lower, clear of the bow)
    { turn: 0, tilt: 0 }, // straight ahead
    { turn: -24, tilt: 20 }, // down-left
    { turn: 24, tilt: 20 }, // down-right
    { turn: 36, tilt: 0 }, // right
    { turn: -36, tilt: 0 }, // left
]
const BALL = 62 // radius the eyes roll on
const EYE_APART = 10 // degrees each eye sits from the middle of her gaze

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

// Thinking: her gaze goes round in a circle, a step at a time (steady speed, so the steps join up)
const THINK_STEP_MS = 180
const THINK_LOOKS = Array.from({ length: 8 }, (_, i) => ({
    turn: 24 * Math.cos((i * Math.PI) / 4),
    tilt: 20 * Math.sin((i * Math.PI) / 4),
}))
const THINK_ROLL = `transform ${THINK_STEP_MS}ms linear`
const GAZE_LEFT = { turn: -36, tilt: 0 }
const ASLEEP_LOOK = { turn: 0, tilt: 8 }

// Watching the mouse: how near it has to come (px past her edge), and how quickly her eyes follow it
const NOTICE = 140
const FOLLOW = 'transform 160ms ease-out'

export interface GoldieHandle {
    play: (name: MoveName) => void
    rest: () => void // stop whatever she's doing
}

// The look of one eye. Closed eyes curve up when happy and down when asleep.
function Eye({ face, blinking }: { face: Face; blinking: boolean }) {
    if (face === 'happy' || face === 'asleep')
        return (
            <svg width='13' height='9' viewBox='0 0 13 9' fill='none' stroke='#111' strokeWidth='4' strokeLinecap='round'>
                <path d={face === 'happy' ? 'M2 7C3.5 1 9.5 1 11 7' : 'M2 2.5C3.5 7.5 9.5 7.5 11 2.5'} />
            </svg>
        )
    return <div data-eye className={`shrink-0 rounded-full bg-[#111] ${face === 'wide' ? 'h-8 w-[13px]' : blinking ? 'h-1 w-[11px]' : 'h-6 w-[11px]'}`}></div>
}

const BASE_SIZE = 160

// Her outline: eleven round bumps joined by smooth dips, in a 200px box (her 160px body and 20px of room around it)
const OUTLINE =
    'M84.7 29.6A17 17 0 0 1 115.3 29.6A7.0 7.0 0 0 0 125.2 32.5A17 17 0 0 1 150.9 49.0A7.0 7.0 0 0 0 157.7 56.8A17 17 0 0 1 170.4 84.6A7.0 7.0 0 0 0 171.9 94.9A17 17 0 0 1 167.5 125.2A7.0 7.0 0 0 0 163.2 134.6A17 17 0 0 1 143.2 157.7A7.0 7.0 0 0 0 134.5 163.3A17 17 0 0 1 105.2 171.9A7.0 7.0 0 0 0 94.8 171.9A17 17 0 0 1 65.5 163.3A7.0 7.0 0 0 0 56.8 157.7A17 17 0 0 1 36.8 134.6A7.0 7.0 0 0 0 32.5 125.2A17 17 0 0 1 28.1 94.9A7.0 7.0 0 0 0 29.6 84.6A17 17 0 0 1 42.3 56.8A7.0 7.0 0 0 0 49.1 49.0A17 17 0 0 1 74.8 32.5A7.0 7.0 0 0 0 84.7 29.6Z'

const BLUE = '#0D6EFD'
const KNOT = '#0A58CA' // the knot and tails, a shade darker
const LOOP = 'M0 0C-6 -10 -15 -15 -21 -12C-27 -9 -27 9 -21 12C-15 15 -6 10 0 0Z'

// Drawn around 0,0, the middle of its knot
function Ribbon() {
    return (
        <g transform='rotate(-30)'>
            <path d='M0 2C-3 8 -6 12 -11 18M0 2C3 8 6 12 11 18' fill='none' stroke={KNOT} strokeWidth={7} strokeLinecap='round' />
            <path d={LOOP} fill={BLUE} />
            <path d={LOOP} fill={BLUE} transform='scale(-1 1)' />
            <rect x={-5} y={-6.5} width={10} height={13} rx={5} fill={KNOT} />
        </g>
    )
}

interface GoldieProps {
    size?: number // rendered size in px: she's drawn at 160px and scaled, so everything keeps its proportions
    gaze?: 'left' // keep looking one way instead of around: she's looking at something
    thinking?: boolean // think for as long as this is on
    watchful?: boolean // her eyes follow the mouse while it's close to her
    arrive?: MoveName // a move to make once, just after she appears
    ref?: React.Ref<GoldieHandle>
}

export default function Goldie({ size = BASE_SIZE, gaze, thinking: toldToThink = false, watchful = false, arrive, ref }: GoldieProps) {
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
    const ribbon = React.useRef<SVGSVGElement>(null)
    const running = React.useRef<Animation[]>([])

    // Stop every move, gliding each part home from wherever it was so nothing snaps.
    const settle = () => {
        const parts = [body.current, turn.current, ribbon.current].filter((el) => el !== null)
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
        // with motion turned down, only her face changes
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
        const parts: Record<Part, Element | null> = { body: body.current, turn: turn.current, bow: ribbon.current }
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

    // Clicking her makes her hop; asleep, she only stirs.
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

    // Measured from her box, which stays put while she hops. Right on top of her, she looks straight ahead.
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
            const reach = Math.max(away, rect.width / 2) // her eyes are as far round as they go once it's past her edge
            setMouse({ turn: (36 * x) / reach, tilt: (24 * y) / reach })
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
        {/* Three nested layers so the transforms don't fight:
            body (jump + squash) > turn (roll, spin) > breathe (idle scale). */}
        <div
            ref={body}
            onClick={poke}
            className='relative w-40 h-40 origin-bottom cursor-pointer select-none'
        >
            <div ref={turn} className='w-full h-full'>
                <div
                    className='relative w-full h-full'
                    style={{ animation: 'mascot-breathe 3s ease-in-out infinite', transformOrigin: '50% 100%' }}
                >
                    {/* Skin: cut to her outline */}
                    <div className={`absolute -inset-5 bg-mygold ${thinking ? 'mascot-wheel' : ''}`} style={{ clipPath: `path('${OUTLINE}')` }}>
                        <div className='mascot-noise'></div>
                    </div>
                    {/* Bow: its knot sits on her top-left puff, tilted along her edge */}
                    <svg ref={ribbon} className='pointer-events-none absolute origin-top-left overflow-visible' width={1} height={1} style={{ left: 41, top: 18 }}>
                        <Ribbon />
                    </svg>
                    {/* Eyes: two dark pills, close together, each rolling on the ball. When happy they become
                        closed, curved ^ ^ eyes wherever they are. */}
                    {[-EYE_APART, EYE_APART].map((side) => {
                        const { x, y, squeeze } = onBall(look.turn + side * (face === 'wide' ? 1.25 : 1), look.tilt)
                        return (
                            <div key={side} className='pointer-events-none absolute left-1/2 top-1/2 motion-reduce:transition-none!' style={{ transform: `translateX(${x}px)`, transition: across }}>
                                <div className='motion-reduce:transition-none!' style={{ transform: `translateY(${y}px)`, transition: upDown }}>
                                    <div className='absolute -left-3 -top-3 flex h-6 w-6 items-center justify-center motion-reduce:transition-none!' style={{ transform: `scale(${squeeze})`, transition: across }}>
                                        <Eye face={face} blinking={blinking} />
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                    {face === 'asleep' && (
                        <div aria-hidden className='pointer-events-none absolute left-[136px] top-1 font-jetbrains-mono text-xl font-bold leading-none text-blue'>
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
    )
}
