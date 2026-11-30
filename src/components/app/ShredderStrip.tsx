// Paper shredder strip - SAVED FOR LATER, not used anywhere yet.
//
// Idea: a gray strip peeking out from under the bottom of the Command Center
// (the right-side panel on /app), drawn like the mouth of a paper shredder.
// Users would drop a component card onto it to delete it. Shelved for v1
// because drag-to-delete makes accidental deletes too easy; if it comes back,
// pair it with an "Undo" toast so a slip is recoverable.
//
// Usage: place inside the Command Center's `relative w-[320px]` wrapper,
// before the white panel (so the panel covers its top half), and give the
// wrapper `mb-12` so the 48px that peeks out is counted in the layout.
export default function ShredderStrip() {
  return (
    <div className="absolute inset-x-0 -bottom-12 h-24 rounded-lg bg-gray-100 shadow-sm">
      <div className="absolute inset-x-0 bottom-0 flex h-12 flex-col justify-center gap-2 px-4">
        <div className="flex items-center justify-between text-[10px] font-jetbrains-mono font-extralight text-gray-400">
          <span>Drop here to shred</span>
          <i className="bx bx-trash text-xs"></i>
        </div>
        {/* Slot */}
        <div className="relative h-3 overflow-hidden rounded-sm bg-neutral-900 shadow-[inset_0_2px_3px_rgba(0,0,0,0.7),0_1px_0_rgba(255,255,255,0.9)]">
          {/* cutter teeth along the bottom lip of the slot */}
          <div
            className="absolute inset-x-1 bottom-0 h-1"
            style={{ background: 'repeating-linear-gradient(90deg, #9ca3af 0 2px, transparent 2px 5px)' }}
          />
        </div>
      </div>
    </div>
  );
}
