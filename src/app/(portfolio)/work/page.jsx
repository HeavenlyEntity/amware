import Image from 'next/image'
import Link from 'next/link'

import edenkodeCover from '@/images/projects/edenkode-cover.webp'
import headshot from '@/images/photos/strategy-call-headshot.webp'
import { identity } from '@/content/site/identity'
import { siteOrigin } from '@/lib/site-origin'
import { PORTFOLIO, WORK } from '@/content/site/portfolio'
import { CopyEmail } from '@/components/work/copy-email'
import { Val, WorkFooter, WorkNav } from '@/components/work/chrome'

export const metadata = {
  title: 'Alec Mingione, fractional CTO',
  description: PORTFOLIO.positioning,
  alternates: { canonical: '/work' },
  /* noindex until the TBC placeholders are filled; then add /work and
     each project to sitemap.js and drop this. */
  robots: { index: false, follow: true },
  openGraph: {
    title: 'Alec Mingione, fractional CTO',
    description: PORTFOLIO.positioning,
    url: '/work',
    type: 'profile',
  },
}

const IMAGES = { edenkode: edenkodeCover }

/* Footprints on the 12-column grid, in ranked order. Rows sum to 12:
   7x2 lead beside 5 + 5; then 4 + 5 + 3. Seams never run the full group. */
const FOOTPRINT = {
  'edenkode-investor-readiness': 'wk-s7 wk-t-lead',
  'legacy-dotnet-rescue': 'wk-s5',
  'schwab-patch-scheduling': 'wk-s5',
  'honeywell-laptop-imaging': 'wk-s4 wk-t-half',
  conventionsuite: 'wk-s5',
  'authjs-netsuite-provider': 'wk-s3 wk-t-half',
}
const PAPER = 'legacy-dotnet-rescue'

function Tile({ w, lead }) {
  const img = w.image ? IMAGES[w.image] : null
  return (
    <Link
      href={`/work/${w.slug}`}
      aria-label={`${w.title}, ${w.client}: ${w.role}. ${w.outcome}`}
      className={`wk-tile${lead ? ' wk-tile-lead' : ''}${
        w.slug === PAPER ? ' wk-tile-paper' : ''
      }`}
    >
      <article>
        <p className="wk-tile-label">
          {w.client} · <Val v={w.year} />
        </p>
        <h3 className="wk-tile-title">{w.title}</h3>
      </article>
      <div className="wk-tile-bottom">
        {w.figure ? (
          <p className="wk-fig">
            {w.figure.value}
            <span className="wk-fig-unit">{w.figure.unit}</span>
          </p>
        ) : null}
        <dl className="wk-tile-facts">
          <div>
            <dt>Role</dt>
            <dd>{w.role}</dd>
          </div>
          {w.figure ? null : (
            <div>
              <dt>Result</dt>
              <dd>{w.outcome}</dd>
            </div>
          )}
        </dl>
      </div>
      {img ? (
        <div className="wk-tile-media">
          <Image
            src={img}
            alt={w.imageAlt}
            sizes="(min-width: 1024px) 420px, 100vw"
            priority
          />
        </div>
      ) : null}
    </Link>
  )
}

function personJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    mainEntity: {
      '@type': 'Person',
      name: identity.name,
      jobTitle: identity.role,
      email: `mailto:${identity.email}`,
      url: `${siteOrigin}/work`,
      image: `${siteOrigin}${headshot.src}`,
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Phoenix',
        addressRegion: 'AZ',
        addressCountry: 'US',
      },
      sameAs: [identity.linkedin, identity.github, identity.x],
      worksFor: { '@type': 'Organization', name: identity.legalName },
    },
  }
}

export default function WorkIndex() {
  return (
    <>
      <WorkNav current="Work" />
      <main id="main">
        <section aria-labelledby="name" className="wk-wrap wk-grid wk-open">
          <div className="wk-c1-7">
            <h1 id="name" className="wk-h1-name">
              {PORTFOLIO.name}
            </h1>
            <p className="wk-open-line">{PORTFOLIO.positioning}</p>
          </div>
          <div className="wk-c9-12 wk-open-aside">
            <p className="wk-body wk-muted" style={{ fontSize: 17 }}>
              <Val v={PORTFOLIO.availability} />
            </p>
            <a className="wk-email" href={`mailto:${PORTFOLIO.email}`}>
              {PORTFOLIO.email}
            </a>
          </div>
        </section>

        <section
          id="work"
          aria-labelledby="work-h"
          className="wk-wrap"
          style={{ scrollMarginTop: 80 }}
        >
          <h2
            id="work-h"
            className="wk-label wk-muted"
            style={{ margin: '0 0 16px' }}
          >
            Selected work, 2020 to now
          </h2>
          <ul role="list" className="wk-group" aria-labelledby="work-h">
            {WORK.map((w, i) => (
              <li key={w.slug} className={FOOTPRINT[w.slug]}>
                <Tile w={w} lead={i === 0} />
              </li>
            ))}
          </ul>
          <div className="wk-group-foot">
            <p
              className="wk-label wk-muted"
              style={{ margin: 0, alignSelf: 'center' }}
            >
              Personal and open-source work is labelled as such.
            </p>
            <Link href={PORTFOLIO.archive.href} className="wk-link wk-label">
              {PORTFOLIO.archive.label}
            </Link>
          </div>
        </section>

        <section
          id="about"
          aria-labelledby="about-h"
          className="wk-wrap wk-grid wk-band"
          style={{ scrollMarginTop: 80 }}
        >
          <h2 id="about-h" className="wk-h2 wk-band-head">
            About
          </h2>
          <div className="wk-c1-3">
            <Image
              src={headshot}
              alt="Alec Mingione, head and shoulders, looking at the camera."
              className="wk-photo"
              sizes="272px"
            />
          </div>
          <div className="wk-c5-11" style={{ marginTop: 0 }}>
            {PORTFOLIO.about.map((p) => (
              <p key={p.slice(0, 24)} className="wk-body">
                {p}
              </p>
            ))}
            <p className="wk-body" style={{ marginTop: 24 }}>
              <span className="wk-tbc">TBC: CV link, PDF, with its month</span>
            </p>
          </div>
        </section>

        <section
          id="contact"
          aria-labelledby="contact-h"
          className="wk-wrap wk-grid wk-band"
          style={{ scrollMarginTop: 80 }}
        >
          <h2 id="contact-h" className="wk-h2 wk-band-head">
            Contact
          </h2>
          <div className="wk-c1-8">
            <p style={{ margin: 0 }}>
              <a
                className="wk-contact-email"
                href={`mailto:${PORTFOLIO.email}`}
              >
                {PORTFOLIO.email}
              </a>
              <CopyEmail email={PORTFOLIO.email} />
            </p>
            <dl className="wk-facts">
              <div>
                <dt className="wk-label">Availability</dt>
                <dd>
                  <Val v={PORTFOLIO.availability} />
                </dd>
              </div>
              <div>
                <dt className="wk-label">Where</dt>
                <dd>
                  {PORTFOLIO.location} {PORTFOLIO.timezone}.
                </dd>
              </div>
              <div>
                <dt className="wk-label">Reply time</dt>
                <dd>{PORTFOLIO.replyTime}</dd>
              </div>
              <div>
                <dt className="wk-label">Rates</dt>
                <dd>{PORTFOLIO.rate}</dd>
              </div>
            </dl>
          </div>
        </section>
      </main>
      <WorkFooter />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd()) }}
      />
    </>
  )
}
