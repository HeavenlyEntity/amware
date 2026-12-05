'use client'

import { motion } from 'motion/react'
import { useReducedMotion } from '@/components/AccessibilityProvider'
import { IntroCallPill } from './hire-actions'

/* "Three ways to work with me", replacing "Pick your entry point". The
   wording of each way is the messaging plan's (section 6.3); every one is
   about 20 hours a week.

   Three plain rows: the name of the way on the left, what it means on the
   right. An earlier version sat each way beside a small mock card (a
   checklist, a seat list, a paperwork tracker). Those were decoration
   dressed as product UI and carried labels the plan never wrote, so they
   are gone. */

const easeOut = [0.16, 1, 0.3, 1]

const ways = [
  {
    title: 'Fractional retainer',
    note: 'Starts with a 30-day diagnostic',
    body: 'I start with a 30-day technology diagnostic and a roadmap. The monthly retainer is then shaped by those results. I own architecture, roadmap and vendor decisions and ship code alongside your team, about 20 hours a week.',
  },
  {
    title: 'Part-time or interim leadership',
    note: 'Start immediately or in two weeks',
    body: 'About 20 hours a week as your CTO, VP Engineering or Head of Engineering while you hire or decide. Start immediately or in two weeks.',
  },
  {
    title: 'Contract',
    note: 'Billed through AMWARE Technologies LLC',
    body: 'Engagements billed through AMWARE Technologies LLC, directly or through your agency, about 20 hours a week. I send an invoice for the retainer; the agreement follows payment. If you want a proposal or statement of work first, I will send one.',
  },
]

export function ThreeWays() {
  const reduce = useReducedMotion()

  return (
    <section className="px-6 py-16 md:py-32">
      <div className="mx-auto max-w-6xl">
        <h2
          style={{ fontFamily: 'Layer, sans-serif' }}
          className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 md:text-4xl lg:text-5xl"
        >
          Three ways to work with me
        </h2>

        <ol className="border-[var(--amw-line)] mt-10 border-b border-dashed md:mt-14">
          {ways.map((way, index) => (
            <motion.li
              key={way.title}
              initial={reduce ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{
                duration: 0.6,
                delay: index * 0.08,
                ease: easeOut,
              }}
              className="border-[var(--amw-line)] group grid grid-cols-1 gap-x-12 gap-y-4 border-t border-dashed py-8 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:py-10"
            >
              <div>
                <h3 className="group-hover:text-[var(--amw-accent-ink)] text-xl font-medium tracking-tight text-zinc-900 transition-colors duration-300 dark:text-zinc-50 md:text-2xl">
                  {way.title}
                </h3>
                <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                  {way.note}
                </p>
              </div>
              <p className="text-base leading-7 text-zinc-700 dark:text-zinc-300 md:text-lg md:leading-8">
                {way.body}
              </p>
            </motion.li>
          ))}
        </ol>

        <div className="mt-12">
          <IntroCallPill source="Three ways to work with me" />
        </div>
      </div>
    </section>
  )
}
