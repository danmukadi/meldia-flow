import type { ReactNode } from 'react'

// A dark card with its corners cut at an angle, like the hero's panel, and a thin border that follows the cuts: one cut
// shape in the border's colour, and the same shape a pixel smaller on top.
export const cut = (c: string) => `polygon(${c} 0, calc(100% - ${c}) 0, 100% ${c}, 100% calc(100% - ${c}), calc(100% - ${c}) 100%, ${c} 100%, 0 calc(100% - ${c}), 0 ${c})`

export default function CutCard({ className = '', children }: { className?: string; children?: ReactNode }) {
  return (
    <div className={`grid bg-[#7A6E45] p-px ${className}`} style={{ clipPath: cut('1rem') }}>
      <div className='grid bg-[#2A2205] text-white' style={{ clipPath: cut('calc(1rem - 0.4px)') }}>{children}</div>
    </div>
  )
}
