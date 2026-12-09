/* The three policy sets, one per revenue line, and the documents in each.
   The routes are /legal/<set>/<doc>; the pages are static, so this list is
   the whole of them. Every line has terms, a privacy policy and a refund
   policy. WareKit also has a license, kept as its own document the way MUI
   keeps the MUI X licence apart from its store terms: the terms cover the
   purchase, the license covers what the buyer may do with the code.

   Each line's facts live in its own document components under
   src/components/legal. The terms and privacy policies are filled in from
   General Legal's CC0 templates, which are kept unchanged in
   docs/legal/templates. Anything not confirmed in the repo is a visible
   TODO(alec) on the page, never a guess.

   `disputes` is how a line's terms settle a dispute. Kits and guides go to
   court (owner decision 2026-11-15): the template's arbitration costs more
   to file than a kit costs to buy. Services keep the template's JAMS clause
   until that line is decided. */

export const LEGAL_SETS = [
  {
    key: 'warekit',
    name: 'WareKit',
    title: 'WareKit boilerplates',
    offering: 'WareKit boilerplate and starter kits for NetSuite',
    catalogHref: '/products',
    catalogLabel: 'WareKit kits',
    disputes: 'courts',
    docs: ['terms', 'license', 'privacy', 'refund'],
  },
  {
    key: 'services',
    name: 'Fractional CTO services',
    title: 'Fractional CTO services',
    offering: 'fractional CTO and technical advisory services',
    catalogHref: '/services',
    catalogLabel: 'Services',
    disputes: 'arbitration',
    docs: ['terms', 'privacy', 'refund'],
  },
  {
    key: 'products',
    name: 'Digital products',
    title: 'Digital products',
    offering: 'digital guides and checklists',
    catalogHref: '/digital-products',
    catalogLabel: 'Digital products',
    disputes: 'courts',
    docs: ['terms', 'privacy', 'refund'],
  },
]

/* In the order the tabs and the index show them. `summary` is the line under
   a document's link on /legal. `fromTemplate` marks the two adapted from
   General Legal's templates, which carry its credit at the foot. */
export const LEGAL_DOCS = [
  {
    key: 'terms',
    label: 'Terms of service',
    summary: 'The agreement for buying from us and using the site.',
    fromTemplate: true,
  },
  {
    key: 'license',
    label: 'License',
    summary: 'What each edition lets you do with a kit’s code.',
  },
  {
    key: 'privacy',
    label: 'Privacy policy',
    summary: 'What we collect, why, and who handles it for us.',
    fromTemplate: true,
  },
  {
    key: 'refund',
    label: 'Refund policy',
    summary: 'When you can get your money back, and how to ask.',
  },
]

/* A set's own documents, in LEGAL_DOCS order. */
export function setDocs(set) {
  return LEGAL_DOCS.filter((doc) => set.docs.includes(doc.key))
}

export function legalSet(key) {
  return LEGAL_SETS.find((set) => set.key === key) ?? null
}

export function legalDoc(key) {
  return LEGAL_DOCS.find((doc) => doc.key === key) ?? null
}

export function legalHref(setKey, docKey) {
  return `/legal/${setKey}/${docKey}`
}
