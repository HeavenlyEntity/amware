'use client'

import { motion, useInView } from 'motion/react'
import { useRef } from 'react'
import { useReducedMotion } from '@/components/AccessibilityProvider'
import { StepsRail } from '@/components/blocks/how-it-works-10'
import { SectionEyebrow } from './section-eyebrow'
import { IntroCallPill } from './hire-actions'

/* "Three ways to work with me", replacing "Pick your entry point". The
   wording of each way is the messaging plan's (section 6.3); every one is
   about 20 hours a week. The small card beside each way restates facts
   from the same paragraph and adds none. */

const easeOut = [0.16, 1, 0.3, 1]

const ways = [
  {
    day: '01',
    effort: 'about 20 hours a week',
    title: 'Fractional retainer',
    body: 'I start with a 30-day technology diagnostic and a roadmap. The monthly retainer is then shaped by those results. I own architecture, roadmap and vendor decisions and ship code alongside your team, about 20 hours a week.',
    artifact: {
      kind: 'outline',
      title: 'Technology diagnostic',
      sub: '30 days',
      sections: [
        { label: 'Architecture review', state: 'done' },
        { label: 'Release process review', state: 'done' },
        { label: 'Risk list in plain language', state: 'done' },
        { label: 'Recommended roadmap', state: 'done' },
      ],
      foot: 'The retainer is shaped by these results',
    },
  },
  {
    day: '02',
    effort: 'start immediately or in two weeks',
    title: 'Part-time or interim leadership',
    body: 'About 20 hours a week as your CTO, VP Engineering or Head of Engineering while you hire or decide. Start immediately or in two weeks.',
    artifact: {
      kind: 'rows',
      title: 'The seat I hold',
      meta: '20 hrs a week',
      rows: [
        { mark: '01', name: 'CTO', role: 'Interim' },
        { mark: '02', name: 'VP Engineering', role: 'Interim' },
        { mark: '03', name: 'Head of Engineering', role: 'Interim' },
      ],
    },
  },
  {
    day: '03',
    effort: 'billed through AMWARE Technologies LLC',
    title: 'Contract',
    body: 'Engagements billed through AMWARE Technologies LLC, directly or through your agency, about 20 hours a week. I send an invoice for the retainer; the agreement follows payment. If you want a proposal or statement of work first, I will send one.',
    artifact: {
      kind: 'progress',
      title: 'Contracting',
      done: 'Invoice first',
      figures: [
        { label: 'First', value: 'Invoice' },
        { label: 'Then', value: 'Agreement' },
        { label: 'On request', value: 'SOW' },
      ],
    },
  },
]

export function ThreeWays() {
  const headerRef = useRef(null)
  const inView = useInView(headerRef, { once: true, amount: 0.5 })
  const reduce = useReducedMotion()

  return (
    <section className="px-6 py-16 md:py-32">
      <div className="mx-auto max-w-6xl">
        <motion.div
          ref={headerRef}
          className="text-center"
          initial={reduce ? false : { opacity: 0, y: 20 }}
          animate={inView || reduce ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.6, ease: easeOut }}
        >
          <SectionEyebrow index="02" label="THE PROTOCOL" />
          <h2
            style={{ fontFamily: 'Layer, sans-serif' }}
            className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 md:text-4xl lg:text-5xl"
          >
            Three ways to work with me
          </h2>
        </motion.div>

        <StepsRail steps={ways} className="mt-12 lg:mt-20" />

        <div className="mt-14 flex justify-center">
          <IntroCallPill source="Three ways to work with me" />
        </div>
      </div>
    </section>
  )
}
