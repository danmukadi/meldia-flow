'use client'
import React from 'react'

// Goldie: Meldia's gold mascot (cheeky but sweet), in her own file so she can grow apart from Blue
// (components/Mascot.tsx). A gold (mygold #FFC700) square with two 8-bit eyes, pixel eyelashes and a blue
// pixel bow on her top-left corner. She breathes while idle, blinks, and hops her eyes around her body.
// Clicking her makes her hop, wobble on landing and smile (^ ^) for a moment.
// Animations (mascot-hop / mascot-shake / mascot-breathe / mascot-flash) live in globals.css.

// Spots the eyes can hop to, as top/left offsets (px) inside the 160px body.
// The eye pair is 36px wide x 28px tall, so these keep it fully on the body.
const EYE_SPOTS = [
    { top: 24, left: 100 },  // top-right (also where the happy eyes go)
    { top: 24, left: 24 },   // top-left
    { top: 66, left: 62 },   // center
    { top: 108, left: 24 },  // bottom-left
    { top: 108, left: 100 }, // bottom-right
    { top: 66, left: 100 },  // middle-right
    { top: 66, left: 24 },   // middle-left
]

const HAPPY_MS = 1600


// Eye position when gazing right: vertically centered, pushed up against her
// right edge (12px in) so it reads as a sideways look.
const GAZE_RIGHT = { top: 66, left: 112 }
// Looking up: eyes high in a top corner. up-left sits 20px in (not flush) so
// pixel lashes, which flare 8px outward, stay on the body.
const GAZE_SPOTS = {
    right: GAZE_RIGHT,
    left: { top: 66, left: 20 }, // 20px in, not flush, so lashes stay on the body
    'up-right': { top: 14, left: 112 },
    'up-left': { top: 14, left: 20 },
}

interface GoldieProps {
    // Rendered size in px. She's drawn at 160px and scaled, so eyes, hop and shake all keep their proportions.
    size?: number
    // Thinking state: body snap-flashes through brand colors, eyes squint to short slits, and three pixel
    // thought dots blink in turn above her top-right corner.
    loading?: boolean
    // Thinking-state options: flash = the color flash (on by default); dotsSide = which top corner the
    // thought dots rise from ('left' when her top-right is hidden).
    flash?: boolean
    dotsSide?: 'left' | 'right'
    // Fix the eyes on one side instead of letting them hop - she's looking at something.
    gaze?: 'right' | 'left' | 'up-left' | 'up-right'
}

// Accessories, drawn as pixel grids: X = main color, K = darker shade (knot), . = empty.
const ACCESSORY_PIXEL = 6

const BOW = [
    'X.....X',
    'XX...XX',
    'XXXKXXX',
    'XX...XX',
    'X.....X',
]
const BOW_COLORS = { X: '#0D6EFD', K: '#0A58CA' } // blue on her gold


function PixelArt({ rows, colors, style }: { rows: string[]; colors: Record<string, string>; style: React.CSSProperties }) {
    return (
        <div
            className='absolute grid pointer-events-none'
            style={{ gridTemplateColumns: `repeat(${rows[0].length}, ${ACCESSORY_PIXEL}px)`, gridAutoRows: `${ACCESSORY_PIXEL}px`, ...style }}
        >
            {rows.flatMap((row, r) =>
                row.split('').map((cell, c) => <div key={`${r}-${c}`} style={{ background: colors[cell] ?? 'transparent' }}></div>)
            )}
        </div>
    )
}

const BASE_SIZE = 160

export default function Goldie({ size = BASE_SIZE, loading = false, flash = true, dotsSide = 'right', gaze }: GoldieProps) {
    const [spot, setSpot] = React.useState(0)
    const [blinking, setBlinking] = React.useState(false)

    // `happyKey` bumps on every click so a re-click restarts the hop/shake.
    const [happy, setHappy] = React.useState(false)
    const [happyKey, setHappyKey] = React.useState(0)
    const happyTimeout = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

    const handleClick = () => {
        setHappy(true)
        setHappyKey((k) => k + 1)
        clearTimeout(happyTimeout.current)
        happyTimeout.current = setTimeout(() => setHappy(false), HAPPY_MS)
    }

    React.useEffect(() => () => clearTimeout(happyTimeout.current), [])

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

    // Hop the eyes to a different spot every 3-6s. Instant jump - 8-bit.
    React.useEffect(() => {
        let timeout: ReturnType<typeof setTimeout>
        const scheduleMove = () => {
            timeout = setTimeout(() => {
                setSpot((prev) => {
                    let next = prev
                    while (next === prev) next = Math.floor(Math.random() * EYE_SPOTS.length)
                    return next
                })
                scheduleMove()
            }, 3000 + Math.random() * 3000)
        }
        scheduleMove()
        return () => clearTimeout(timeout)
    }, [])

    // While happy, eyes sit in the top-right corner regardless of spot.
    const { top, left } = happy
        ? EYE_SPOTS[0]
        : gaze
                ? GAZE_SPOTS[gaze]
                : EYE_SPOTS[spot]

    return (
        // Outer box takes up `size` in layout; the 160px drawing inside is scaled to fit.
        <div style={{ width: size, height: size }}>
        <div style={{ width: BASE_SIZE, height: BASE_SIZE, transform: `scale(${size / BASE_SIZE})`, transformOrigin: '0 0' }}>
        {/* Three nested layers so the transforms don't fight:
            hop (translate + squash) > shake (rotate) > breathe (idle scale). */}
        <div
            key={happyKey}
            onClick={handleClick}
            className='relative w-40 h-40 cursor-pointer select-none'
            style={happyKey ? { animation: 'mascot-hop 700ms ease-out', transformOrigin: '50% 100%' } : undefined}
        >
            <div
                className='w-full h-full'
                style={happyKey ? { animation: 'mascot-shake 500ms ease-in-out 450ms' } : undefined}
            >
                <div
                    className='relative w-full h-full'
                    style={{ animation: 'mascot-breathe 3s ease-in-out infinite', transformOrigin: '50% 100%' }}
                >
                    {/* Skin - clipped to the rounded body on its own layer, so accessories
                        like the bow can poke out past the body's edge. */}
                    <div className='absolute inset-0 bg-mygold rounded-sm overflow-hidden'>
                        {loading && flash && <div className='absolute inset-0' style={{ animation: 'mascot-flash 600ms step-end infinite' }}></div>}
                        <div className='mascot-noise'></div>
                    </div>
                    {/* Pixel bow perched on the top-left corner, tilted a little */}
                    <PixelArt rows={BOW} colors={BOW_COLORS} style={{ top: -16, left: 12, transform: 'rotate(-12deg)' }} />
                    {/* Thinking dots - three pixels rising off her top-right corner, blinking in turn
                        (dot-appear in globals.css, same as the afford page's "awaiting..." dots) */}
                    {loading && (
                        <div
                            // dots grow outward from the body, so on the left the row is reversed
                            className={`absolute flex items-end gap-1.5 pointer-events-none ${dotsSide === 'left' ? 'flex-row-reverse' : ''}`}
                            style={dotsSide === 'left' ? { top: -40, left: -8 } : { top: -40, right: -8 }}
                        >
                            {[0, 1, 2].map((i) => (
                                <div
                                    key={i}
                                    className='bg-blue'
                                    style={{
                                        width: 8 + i * 4,
                                        height: 8 + i * 4,
                                        marginBottom: i * 8,
                                        opacity: 0,
                                        animation: `dot-appear 1.2s ease-in-out ${i * 0.2}s infinite`,
                                    }}
                                ></div>
                            ))}
                        </div>
                    )}
                    {/* Eyes: two tall white rectangles. When happy they become
                        closed ^ ^ eyes, each three 4px pixels. */}
                    <div
                        className='absolute flex gap-3 items-center h-7'
                        style={{ top, left }}
                    >
                        {[0, 1].map((i) =>
                            happy ? (
                                <div key={i} className='relative w-3 h-2'>
                                    <div className='absolute left-0 top-1 w-1 h-1 bg-white'></div>
                                    <div className='absolute left-1 top-0 w-1 h-1 bg-white'></div>
                                    <div className='absolute left-2 top-1 w-1 h-1 bg-white'></div>
                                </div>
                            ) : (
                                // loading = squint: short slits instead of tall eyes
                                <div key={i} className={`relative w-3 bg-white ${blinking ? 'h-[3px]' : loading ? 'h-2' : 'h-7'}`}>
                                    {/* lashes flare outward: left eye to the left, right eye to the right */}
                                    <div className={`absolute w-1 h-1 bg-white -top-1 ${i === 0 ? '-left-1' : '-right-1'}`}></div>
                                    <div className={`absolute w-1 h-1 bg-white top-0 ${i === 0 ? '-left-2' : '-right-2'}`}></div>
                                </div>
                            )
                        )}
                    </div>
                </div>
            </div>
        </div>
        </div>
        </div>
    )
}
