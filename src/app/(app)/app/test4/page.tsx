import { notFound } from 'next/navigation'
// Test page: the component panel from the /app grid on its own, centered.
// Same size as the grid's left panel (300px wide, screen height minus 3rem).
const Page = () => {
  // design playground: only while developing (npm run dev); a 404 in production
  if (process.env.NODE_ENV === 'production') notFound()
  return (
    <div className='flex min-h-screen items-center justify-center'>
      <div className='h-[calc(100vh-3rem)] w-[300px] bg-white dark:bg-gray-900 rounded-lg shadow-md'>
        <p className="text-xl font-outfit">Welcome back, Daniel!</p>
        </div>
    </div>
  )
}

export default Page
