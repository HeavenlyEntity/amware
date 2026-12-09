import { notFound } from 'next/navigation'

import { KitLicense } from '@/components/legal/KitLicense'
import { LegalLayout } from '@/components/legal/LegalLayout'
import { PrivacyPolicy } from '@/components/legal/PrivacyPolicy'
import { RefundPolicy } from '@/components/legal/RefundPolicy'
import { TermsOfService } from '@/components/legal/TermsOfService'
import { LEGAL_SETS, legalDoc, legalSet, setDocs } from '@/content/legal/sets'
import { withSocialImage } from '@/lib/social/metadata'

/* Ten static pages: terms, privacy and refund for each of the three lines,
   and the license WareKit alone has. Any other pair is a 404 at build time
   rather than a render. */
export const dynamicParams = false

export function generateStaticParams() {
  return LEGAL_SETS.flatMap((set) =>
    setDocs(set).map((doc) => ({ set: set.key, doc: doc.key }))
  )
}

const DOCUMENTS = {
  terms: TermsOfService,
  license: KitLicense,
  privacy: PrivacyPolicy,
  refund: RefundPolicy,
}

export async function generateMetadata({ params }) {
  const { set: setKey, doc: docKey } = await params
  const set = legalSet(setKey)
  const doc = legalDoc(docKey)
  if (!set || !doc || !set.docs.includes(doc.key)) return {}
  return withSocialImage(
    {
      title: `${set.name} ${doc.label.toLowerCase()}`,
      description: `The ${doc.label.toLowerCase()} for AMWARE ${set.offering}.`,
      alternates: { canonical: `/legal/${set.key}/${doc.key}` },
      /* Kept out of search while the drafts carry TODO(alec) markers. */
      robots: { index: false, follow: true },
    },
    'pricing'
  )
}

export default async function LegalPage({ params }) {
  const { set: setKey, doc: docKey } = await params
  const set = legalSet(setKey)
  const doc = legalDoc(docKey)
  if (!set || !doc || !set.docs.includes(doc.key)) notFound()
  const Document = DOCUMENTS[doc.key]
  return (
    <LegalLayout set={set} doc={doc}>
      <Document set={set} />
    </LegalLayout>
  )
}
