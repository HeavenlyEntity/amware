import Link from 'next/link'

import { PORTFOLIO, isTbc } from '@/content/site/portfolio'

/* A value, or a dashed placeholder when Alec has not confirmed it yet. */
export function Val({ v }) {
  if (isTbc(v)) {
    return (
      <span className="wk-tbc" title="Placeholder: to be confirmed">
        TBC: {v.hint}
      </span>
    )
  }
  return v
}

export const plain = (v) => (isTbc(v) ? 'TBC' : v)

const INDEX = [
  { n: '01', label: 'Work', href: '/work#work' },
  { n: '02', label: 'About', href: '/work#about' },
  { n: '03', label: 'Contact', href: '/work#contact' },
]

export function WorkNav({ current }) {
  return (
    <header className="wk-nav">
      <nav aria-label="Main" className="wk-wrap wk-grid">
        <Link href="/work" className="wk-nav-name">
          {PORTFOLIO.name}
        </Link>
        <div className="wk-nav-index">
          {INDEX.map((i) => (
            <Link
              key={i.n}
              href={i.href}
              className="wk-label"
              aria-current={current === i.label ? 'true' : undefined}
            >
              <span className="wk-muted">{i.n}</span>
              <span className="wk-nav-word">{i.label}</span>
            </Link>
          ))}
        </div>
        <a
          href={`mailto:${PORTFOLIO.email}`}
          className="wk-btn wk-btn-quiet wk-label wk-nav-action"
        >
          Email me
        </a>
      </nav>
    </header>
  )
}

/* One ruled line of fields; becomes a short list below 1280px. */
export function TitleStrip({
  fields,
  label = 'Sheet details',
  className = '',
}) {
  return (
    <dl className={`wk-strip wk-label ${className}`} aria-label={label}>
      {fields.map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  )
}

export function WorkFooter() {
  const year = new Date().getFullYear()
  return (
    <footer className="wk-foot wk-wrap">
      <TitleStrip
        label="Site details"
        className="wk-strip-4"
        fields={[
          ['Drawn by', PORTFOLIO.name],
          ['Entity', 'AMWARE Technologies LLC'],
          [
            'Elsewhere',
            PORTFOLIO.social.map((s) => (
              <a key={s.label} href={s.href} rel="me noopener" target="_blank">
                {s.label}
              </a>
            )),
          ],
          ['Year', String(year)],
        ]}
      />
    </footer>
  )
}
