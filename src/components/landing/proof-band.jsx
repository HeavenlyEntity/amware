'use client'

import Link from 'next/link'
import { motion } from 'motion/react'
import { useCallback } from 'react'
import { useReducedMotion } from '@/components/AccessibilityProvider'
import { cn } from '@/lib/utils'

/* Proof a visitor can check, replacing the unlabeled "99.98% uptime" and
   "+38% traffic" readout the homepage used to carry. Four facts, each with
   its source one click away. Every figure is from the messaging plan
   (section 6.4) or the public resume: add none without a source.

   The tiles follow the cursor with a soft teal light; the position is
   written straight to CSS variables so no React state moves per frame. */

const easeOut = [0.16, 1, 0.3, 1]

const facts = [
  {
    kicker: 'EdenKode',
    figure: '20+',
    copy: '20+ employees and contractors, 4 department leads, technology budget up to $650K. EdenKode Investor Readiness is in live beta.',
    link: { href: 'https://edenkode.io', label: 'edenkode.io' },
    wide: true,
  },
  {
    kicker: 'NewGen Business Solutions',
    figure: '2h → 40m',
    copy: 'Release time cut from about 2 hours to about 40 minutes, across 1 to 2 releases and about 2 hotfixes a week.',
    link: { href: '/projects', label: 'ConventionSuite and PortalGen' },
  },
  {
    kicker: 'Chamoji',
    figure: 'Live beta',
    copy: 'Open-source npm CLI and GitHub Action that turns git history into changelogs, semantic versions and GitHub releases.',
    link: { href: 'https://chamoji.dev', label: 'chamoji.dev' },
  },
  {
    kicker: 'Open source',
    figure: 'PR #865',
    copy: 'Oracle NetSuite SuiteCloud SDK PR #865 is live: monorepo detection for Jest unit testing, approved by Oracle maintainers. Auth.js PR #8865 is also live.',
    link: {
      href: 'https://github.com/oracle/netsuite-suitecloud-sdk/pull/865',
      label: 'Verify on GitHub',
    },
    wide: true,
    featured: true,
  },
]

function Tile({ fact, index }) {
  const reduce = useReducedMotion()
  const follow = useCallback((event) => {
    const tile = event.currentTarget
    const box = tile.getBoundingClientRect()
    tile.style.setProperty('--mx', `${event.clientX - box.left}px`)
    tile.style.setProperty('--my', `${event.clientY - box.top}px`)
  }, [])
  const external = fact.link.href.startsWith('http')
  const LinkTag = external ? 'a' : Link

  return (
    <motion.article
      onPointerMove={reduce ? undefined : follow}
      initial={reduce ? false : { opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.6, delay: index * 0.08, ease: easeOut }}
      className={cn(
        'min-h-64 @container group relative flex flex-col gap-4 overflow-hidden rounded-2xl p-6 sm:p-8 md:p-9',
        'before:pointer-events-none before:absolute before:inset-0 before:opacity-0 before:transition-opacity before:duration-300 hover:before:opacity-100',
        fact.wide ? 'md:col-span-7' : 'md:col-span-5',
        fact.featured
          ? 'before:bg-[radial-gradient(460px_circle_at_var(--mx,50%)_var(--my,50%),rgba(255,255,255,0.16),transparent_62%)] bg-gradient-to-br from-[#0b756c] to-[#064e48] text-white'
          : 'bg-[var(--amw-muted)] before:bg-[radial-gradient(460px_circle_at_var(--mx,50%)_var(--my,50%),var(--amw-accent-soft),transparent_62%)]'
      )}
    >
      <p
        /* `.amw-kicker` sets its own muted colour, which beats a utility and
           left this label grey on the teal tile; the featured tile spells
           the same type out with white ink instead. */
        className={cn(
          'relative',
          fact.featured
            ? 'amw-mono text-[0.6875rem] uppercase tracking-[0.14em] text-white/90'
            : 'amw-kicker'
        )}
      >
        {fact.kicker}
      </p>
      <p
        style={{ fontFamily: 'Layer, sans-serif' }}
        className={cn(
          /* Sized from the tile, not the viewport (container units): the
             narrow tile at tablet width is smaller than a phone full-width
             one, and "2h → 40m" must stay on one line in both. */
          'relative whitespace-nowrap text-[length:clamp(1.75rem,13cqw,3.75rem)] font-bold leading-none tracking-tight transition-transform duration-500 group-hover:-translate-y-0.5 motion-reduce:transform-none',
          fact.featured
            ? 'text-white'
            : 'group-hover:text-[var(--amw-accent-ink)] text-zinc-900 transition-colors dark:text-zinc-50'
        )}
      >
        {fact.figure}
      </p>
      <p
        className={cn(
          'relative max-w-xl text-base leading-7 md:text-lg md:leading-8',
          fact.featured ? 'text-white' : 'text-zinc-800 dark:text-zinc-200'
        )}
      >
        {fact.copy}
      </p>
      <LinkTag
        href={fact.link.href}
        {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
        className={cn(
          /* A block, not a flex row: when the label wraps on a phone the
             arrow follows the last word, not the far edge of the tile. */
          'amw-mono relative mt-auto block self-start py-3 text-xs leading-5 tracking-[0.08em] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2',
          fact.featured
            ? 'text-white focus-visible:outline-white'
            : 'text-[var(--amw-accent-ink)] focus-visible:outline-[var(--amw-accent-ink)]'
        )}
      >
        {fact.link.label}
        {/* Plain inline text after a non-breaking space, so the arrow stays
            glued to the last word when the label wraps. (An inline-block
            here is its own break point and dropped to a line by itself.) */}
        <span aria-hidden="true">
          {'\u00a0'}
          {external ? '↗' : '→'}
        </span>
      </LinkTag>
    </motion.article>
  )
}

export function ProofBand() {
  return (
    <section className="px-6 py-16 md:py-32">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 md:mb-12">
          {/* TODO(Alec): the plan gives this band no heading. "Proof" is a
              plain placeholder; replace it with your own words. */}
          <h2
            style={{ fontFamily: 'Layer, sans-serif' }}
            className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 md:text-4xl lg:text-5xl"
          >
            Proof
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          {facts.map((fact, index) => (
            <Tile key={fact.kicker} fact={fact} index={index} />
          ))}
        </div>
      </div>
    </section>
  )
}
