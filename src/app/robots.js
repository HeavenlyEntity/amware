import { siteOrigin } from '@/lib/site-origin'
export default function robots() {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/admin',
          '/api/',
          '/access/',
          '/checkout/',
          '/machine-export/',
          // The free downloads a booking earns: unlisted, never indexed.
          '/downloads/',
          '/get/',
          /* TODO(Alec): add '/speaking' here once Search Console shows it has
             dropped out of the index. Blocking it sooner hides the page's
             noindex tag from crawlers and the old result stays listed. */
        ],
      },
    ],
    sitemap: siteOrigin + '/sitemap.xml',
  }
}
