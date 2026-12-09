// Shared animation loop for the card canvases (income funnel lights, expense
// heartbeat). Keeps them cheap as boards grow:
//   - runs at `fps` (default 30) instead of the screen's full rate; the 8-bit
//     looks move in steps anyway, so it reads the same
//   - skips drawing while the canvas is off-screen (IntersectionObserver), or
//     drawn too small to see (e.g. far zoomed out)
// The browser already pauses requestAnimationFrame in background tabs.

const MIN_VISIBLE_PX = 80 // narrower than this on screen = too small to bother animating

export function runCanvasLoop(canvas: HTMLCanvasElement, draw: (timeMs: number) => void, fps = 30, minVisiblePx = MIN_VISIBLE_PX) {
  let visible = true
  let frame = 0
  let last = -Infinity
  const interval = 1000 / fps

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
  })
  observer.observe(canvas)

  const loop = (time: number) => {
    frame = requestAnimationFrame(loop)
    if (!visible || time - last < interval - 1) return
    if (canvas.getBoundingClientRect().width < minVisiblePx) return
    last = time
    draw(time)
  }
  frame = requestAnimationFrame(loop)

  return () => {
    cancelAnimationFrame(frame)
    observer.disconnect()
  }
}
