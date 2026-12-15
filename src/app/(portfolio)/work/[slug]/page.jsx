import Link from 'next/link'
import { notFound } from 'next/navigation'

import { PORTFOLIO, WORK, nextWork, workBySlug } from '@/content/site/portfolio'
import { HatchDefs, SheetDrawing } from '@/components/work/drawings'
import {
  TitleStrip,
  Val,
  WorkFooter,
  WorkNav,
  plain,
} from '@/components/work/chrome'

/* A project page is a short drawing set: A-001 the system, A-101 the one
   decision that shaped it, A-601 the schedule of role, team and outcome.
   Every sheet: one drawing or table, one headline, one text group, one
   title strip. */

const REV = 'A 2026-12-15'

export function generateStaticParams() {
  return WORK.map((w) => ({ slug: w.slug }))
}

export async function generateMetadata({ params }) {
  const { slug } = await params
  const w = workBySlug(slug)
  if (!w) return {}
  const title = `${w.title}, ${plain(w.year)} · Alec Mingione`
  const description = `${w.role} for ${w.client}. ${w.outcome}`
  return {
    title,
    description,
    alternates: { canonical: `/work/${w.slug}` },
    robots: { index: false, follow: true },
    openGraph: { title, description, url: `/work/${w.slug}`, type: 'article' },
    twitter: { card: 'summary_large_image', title, description },
  }
}

function strip(w, sheet, view, units) {
  return [
    ['Sheet', sheet],
    ['View', view],
    ['Year', plain(w.year)],
    ['Units', units],
    ['Drawn', 'A. Mingione'],
    ['Rev', REV],
  ]
}

export default async function WorkPage({ params }) {
  const { slug } = await params
  const w = workBySlug(slug)
  if (!w) notFound()
  const next = nextWork(slug)
  const d = w.decision

  return (
    <>
      <WorkNav current="Work" />
      <HatchDefs />
      <main id="main">
        {/* A-001: the system, Band layout. */}
        <section aria-labelledby="a001" className="wk-wrap wk-sheet">
          <div className="wk-grid wk-sheet-text">
            <div className="wk-c1-7">
              <p className="wk-label wk-muted" style={{ margin: '0 0 16px' }}>
                {w.client} · <Val v={w.year} />
              </p>
              <h1 id="a001" className="wk-h1">
                {w.title}
              </h1>
            </div>
            <div className="wk-c9-12 wk-aside">
              <p className="wk-body">{w.context}</p>
              {w.link ? (
                <a
                  className="wk-btn wk-label"
                  href={w.link.href}
                  target="_blank"
                  rel="noopener"
                >
                  {w.link.label}
                  <span aria-hidden="true">&rarr;</span>
                </a>
              ) : null}
            </div>
          </div>
          <div className="wk-grid">
            <div className="wk-field wk-c1-8">
              <SheetDrawing
                spec={w.cover}
                title={`${w.title}: ${w.cover.view}`}
              />
            </div>
          </div>
          <TitleStrip fields={strip(w, 'A-001', w.cover.view, w.cover.units)} />
        </section>

        {/* A-101: the decision, Plate layout. */}
        <section aria-labelledby="a101" className="wk-wrap wk-sheet">
          <div className="wk-field wk-field-first">
            <SheetDrawing
              spec={{
                kind: 'fork',
                taken: d.taken,
                notTaken: d.notTaken,
                desc: `The decision: ${d.taken} was taken; ${d.notTaken} was not.`,
              }}
              title={`${w.title}: decision`}
              widths={[1056, 640, 343]}
            />
          </div>
          <div className="wk-grid wk-sheet-text">
            <h2 id="a101" className="wk-h2 wk-c1-7">
              {d.headline}
            </h2>
            <div className="wk-c9-12">
              <p className="wk-body">
                <span className="wk-muted">The constraint: </span>
                {w.constraint}
              </p>
              <p className="wk-body">{d.body}</p>
              {d.pending ? (
                <p className="wk-body">
                  <span className="wk-tbc">TBC: {d.pending}</span>
                </p>
              ) : null}
            </div>
          </div>
          <TitleStrip fields={strip(w, 'A-101', 'Decision', '—')} />
        </section>

        {/* A-601: the schedule. */}
        <section aria-labelledby="a601" className="wk-wrap wk-sheet">
          <div className="wk-grid">
            <h2 id="a601" className="wk-h2 wk-c1-7">
              What I did, and what it changed.
            </h2>
          </div>
          <div className="wk-grid">
            <table className="wk-table wk-c1-8">
              <caption className="wk-skip">
                Role, team and outcome for {w.title}
              </caption>
              <tbody>
                <tr>
                  <th scope="row" className="wk-label">
                    Client
                  </th>
                  <td>{w.client}</td>
                </tr>
                <tr>
                  <th scope="row" className="wk-label">
                    My role
                  </th>
                  <td>{w.role}</td>
                </tr>
                <tr>
                  <th scope="row" className="wk-label">
                    Team
                  </th>
                  <td>{w.team}</td>
                </tr>
                <tr>
                  <th scope="row" className="wk-label">
                    Outcome
                  </th>
                  <td>{w.outcome}</td>
                </tr>
                <tr>
                  <th scope="row" className="wk-label">
                    Source
                  </th>
                  <td>{w.outcomeSource}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="wk-grid">
            <p className="wk-body wk-c1-8" style={{ marginTop: 24 }}>
              <span className="wk-muted">Credits: </span>
              <Val v={w.credits} />
            </p>
          </div>
          <TitleStrip fields={strip(w, 'A-601', 'Schedule', '—')} />
        </section>

        <nav aria-label="More work" className="wk-wrap">
          <div className="wk-next">
            <Link href={`/work/${next.slug}`}>
              <span className="wk-label wk-muted">Next project</span>
              <span className="wk-next-title">
                {next.title}, {plain(next.year)} &rarr;
              </span>
            </Link>
            <Link href="/work#work">
              <span className="wk-label wk-muted">Index</span>
              <span className="wk-next-title">All selected work</span>
            </Link>
            <a href={`mailto:${PORTFOLIO.email}`}>
              <span className="wk-label wk-muted">Write to me</span>
              <span className="wk-next-title">{PORTFOLIO.email}</span>
            </a>
          </div>
        </nav>
      </main>
      <WorkFooter />
    </>
  )
}
