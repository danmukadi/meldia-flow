import type { MetadataRoute } from 'next'
import { SITE } from '@/lib/site'

// /robots.txt: search engines may read everything but the server's own endpoints.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: '/api/' },
    sitemap: `${SITE}/sitemap.xml`,
  }
}
