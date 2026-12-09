import Image from 'next/image'

// The screenshot of the app (public/site_img/hero_img.png) in a rounded frame.
export default function AppShot({ className = '' }: { className?: string }) {
  return (
    <div className={`overflow-hidden rounded-2xl border-[0.5px] border-gray-200 bg-white shadow-[0_20px_50px_rgba(0,0,0,0.08)] dark:border-gray-800 dark:bg-gray-900 dark:shadow-none ${className}`}>
      <Image
        src='/site_img/hero_img.png'
        alt='The Meldia Flow app: an income card connected to rent, student loans and an emergency fund'
        width={4004}
        height={2144}
        sizes='(min-width: 1024px) 1200px, 100vw'
        className='h-auto w-full'
      />
    </div>
  )
}
