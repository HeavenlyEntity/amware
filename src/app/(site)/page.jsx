import { withSocialImage } from '@/lib/social/metadata'
import HomeContent from './HomeContent'
import { getAllArticles } from '@/lib/getAllArticles'
import { getPayloadClient } from '@/lib/getPayloadClient'
import { JsonLd } from '@/components/seo/JsonLd'
import { faqSchema } from '@/lib/seo/schema'
import { faqs } from '@/content/site/faq'
import { DIAGNOSTIC_SLUG } from '@/lib/services/deposit-terms'

export const revalidate = 60

/* Title and description from the hiring messaging plan (section 6.1). They
   carry the resume headline's keywords, since meta keywords themselves are
   ignored by search engines: fractional CTO, SaaS, B2B SaaS, internal
   tools, platform modernization, technical debt, NetSuite, AI. The share
   cards below keep the credentials worded as on /about. */
const HOME_TITLE =
  'Alec Mingione | Fractional CTO | SaaS, B2B SaaS and Internal Tools | Platform Modernization, NetSuite'
const HOME_DESCRIPTION =
  'Fractional CTO and interim VP Engineering. I modernize the software a business runs on: B2B SaaS you sell, or internal tools your team lives in. Technical debt, platform modernization, NetSuite, AI roadmap. Phoenix, 9am-5pm MST.'

export const metadata = withSocialImage(
  {
    title: {
      absolute: HOME_TITLE,
    },
    description: HOME_DESCRIPTION,
    authors: [{ name: 'Alec Mingione', url: '/about' }],
    creator: 'Alec Mingione',
    publisher: 'AMWARE Technologies LLC',
    alternates: { canonical: '/' },
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: '/',
      siteName: 'AMWARE',
      title: HOME_TITLE,
      description:
        'Fractional CTO and AI systems consultant. Woz U certified, with a certificate signed by Apple co-founder Steve Wozniak, and mentored by Brian Meece, founder of RocketHub and Green Light Go.',
    },
    twitter: {
      card: 'summary_large_image',
      site: '@AmwareDotDev',
      creator: '@AmwareDotDev',
      title: HOME_TITLE,
      description:
        'Fractional CTO and AI systems consultant. Woz U certificate signed by Steve Wozniak; mentored by Brian Meece of RocketHub and Green Light Go.',
    },
  },
  'home'
)

export default async function HomePage() {
  const articles = (await getAllArticles())
    .slice(0, 4)
    .map(({ component, ...meta }) => meta)

  let products = []
  let services = []
  let kits = []
  let catalogError = false

  try {
    const payload = await getPayloadClient()
    const [productsRes, servicesRes] = await Promise.all([
      payload.find({
        collection: 'products',
        where: { status: { equals: 'published' } },
        sort: 'order',
        depth: 1,
        limit: 24,
      }),
      payload.find({
        collection: 'services',
        /* The homepage's retainer offers are the Consulting track only; a
           Build & support service belongs on /services' other tab. */
        where: {
          status: { equals: 'published' },
          category: { equals: 'consulting' },
          /* Its row exists only to take a deposit; it is not an offer card. */
          slug: { not_equals: DIAGNOSTIC_SLUG },
        },
        sort: 'order',
        depth: 0,
        limit: 6,
      }),
    ])

    // Featured products lead; fall back to catalog order when none are flagged.
    const featured = productsRes.docs.filter((p) => p.featured)
    products = (featured.length > 0 ? featured : productsRes.docs).slice(0, 3)
    services = servicesRes.docs.slice(0, 3)
    /* The published kits, for the homepage tier cards. Same rows /pricing
       reads, so the two pages cannot quote different prices. */
    kits = productsRes.docs.filter((p) => p.type === 'boilerplate')
  } catch {
    catalogError = true
  }

  return (
    <>
      {/* The same list the FAQ accordion renders on this page. */}
      <JsonLd data={faqSchema(faqs)} />
      <HomeContent
        articles={articles}
        products={products}
        services={services}
        kits={kits}
        catalogError={catalogError}
      />
    </>
  )
}
