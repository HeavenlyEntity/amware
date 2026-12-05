import { documentIndex } from '@/lib/ai/documents'
import { siteOrigin } from '@/lib/site-origin'

/* Public pages with no Markdown mirror, so documentIndex() never lists
   them. Founders' Desk is the site's best answer to "technical advisor for
   a non-technical founder", and it was missing from the sitemap entirely. */
/* /speaking is deliberately absent: the page is noindex until it lists real
   talks, and a sitemap entry would ask crawlers to index it anyway. */
const extraPages = [
  '/digital-products',
  '/products/standard',
  '/pricing',
  '/uses',
  '/founders',
  '/founders/equity',
  '/founders/job-offer',
  '/hire',
  '/story',
]

export default async function sitemap() {
  const docs = await documentIndex()
  return [
    ...new Map(
      docs.map((doc) => [
        doc.source,
        {
          url: doc.source,
          ...(doc.modified ? { lastModified: doc.modified } : {}),
        },
      ])
    ).values(),
    ...extraPages.map((path) => ({ url: siteOrigin + path })),
    { url: docs[0].machine },
  ]
}
