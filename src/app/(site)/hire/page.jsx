import { withSocialImage } from '@/lib/social/metadata'
import { JsonLd } from '@/components/seo/JsonLd'
import { faqSchema } from '@/lib/seo/schema'
import { HIRE } from '@/content/site/hire'
import { testimonials } from '@/content/site/testimonials'
import { HirePage } from '@/components/hire/hire-page'

export const metadata = withSocialImage(
  {
    title: {
      absolute:
        'Hire a Fractional CTO or Interim VP Engineering | Alec Mingione, AMWARE',
    },
    description:
      'For hiring managers and recruiters. Fractional CTO, interim VP Engineering or contract engineering leader for B2B SaaS and internal tools: platform modernization, technical debt, NetSuite, AI roadmap. 20 hours a week, Phoenix, 9am-5pm MST.',
    alternates: { canonical: '/hire' },
  },
  'home'
)

export default function Hire() {
  const voices = HIRE.voices
    .map((name) => testimonials.find((quote) => quote.name === name))
    .filter(Boolean)

  return (
    <>
      {/* The same list the FAQ on this page renders. */}
      <JsonLd data={faqSchema(HIRE.faq)} />
      <HirePage voices={voices} />
    </>
  )
}
