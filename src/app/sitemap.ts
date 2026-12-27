import type { MetadataRoute } from 'next'
import { SITE } from '@/lib/site'

// /sitemap.xml: the pages worth finding in a search. Add new public pages here.
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${SITE}/` }, { url: `${SITE}/privacy` }, { url: `${SITE}/terms` }]
}
