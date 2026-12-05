'use client'

import { motion, useInView } from 'motion/react'
import { useRef } from 'react'
import { useReducedMotion } from '@/components/AccessibilityProvider'
import { PixelCard } from '@/components/react-bits/pixel-card'
import { SectionEyebrow } from './section-eyebrow'

/* Who Alec helps: one problem, drawn as a fork into the two lanes it shows
   up in. The fork is the point of the section, so it draws itself top to
   bottom as the section enters, then a dot travels each branch on a loop.
   Copy and proof lines are the messaging plan's (section 2a). */

const easeOut = [0.16, 1, 0.3, 1]

const lanes = [
  {
    tag: 'A',
    kicker: 'Product lane',
    title: 'The SaaS you sell',
    forWhom:
      'For founders and operators whose product is slowing down, releases are painful, and AI work is stuck on an aging codebase.',
    proof:
      'At NewGen Business Solutions, a consulting company, I built and rebuilt the company’s own B2B SaaS on Oracle NetSuite, including ConventionSuite and PortalGen. I owned architecture and technical direction, moved application front ends from Angular to React and TypeScript, and built CI/CD that cut each SuiteApp release from about 2 hours to about 40 minutes. About 44 client accounts across three products moved to managed bundles. Current product work: the EdenKode Investor Readiness platform, in live beta.',
  },
  {
    tag: 'B',
    kicker: 'Internal lane',
    title: 'The platform your team lives in',
    forWhom:
      'For operators whose teams run on internal tools, estimating, orders, ops, the systems nobody wants to touch.',
    proof:
      'I took over a downed IIS and .NET 2.0 application for a landscaping redesign business, on a 40-hour week at about 3 hours a day to stay inside the client’s budget. The team then rebuilt it from scratch in about a year on React with the client’s existing NetSuite. At Charles Schwab I co-developed a patch-scheduling platform used by 30+ application teams, cutting scheduling from 1 to 2 hours to 5 to 10 minutes.',
  },
]

function Fork({ drawn, reduce }) {
  const line = 'bg-[var(--amw-line-strong)]'
  const draw = (delay, axis) => ({
    initial: reduce ? false : { [axis]: 0 },
    animate: drawn || reduce ? { [axis]: 1 } : { [axis]: 0 },
    transition: { duration: 0.5, delay, ease: easeOut },
  })
  return (
    <div aria-hidden="true" className="hidden flex-col items-center md:flex">
      <motion.span
        {...draw(0.3, 'scaleY')}
        className={`${line} h-7 w-px origin-top`}
      />
      <motion.span {...draw(0.7, 'scaleX')} className={`${line} h-px w-1/2`} />
      <div className="flex w-1/2 justify-between">
        {[0, 1].map((branch) => (
          <motion.span
            key={branch}
            {...draw(1.1, 'scaleY')}
            className={`${line} relative h-7 w-px origin-top`}
          >
            {!reduce && drawn ? (
              <motion.i
                className="bg-[var(--amw-accent)] absolute -left-0.5 h-[5px] w-[5px] rounded-full"
                initial={{ top: '0%', opacity: 0 }}
                animate={{ top: ['0%', '100%'], opacity: [0, 1, 1, 0] }}
                transition={{
                  duration: 1.8,
                  delay: 1.8 + branch * 0.5,
                  repeat: Infinity,
                  repeatDelay: 0.6,
                  ease: 'easeInOut',
                }}
              />
            ) : null}
          </motion.span>
        ))}
      </div>
    </div>
  )
}

export function TwoLanes() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.3 })
  const reduce = useReducedMotion()

  return (
    <section className="px-6 py-16 md:py-32">
      <div ref={ref} className="mx-auto max-w-6xl">
        <motion.div
          className="mb-8 text-center"
          initial={reduce ? false : { opacity: 0, y: 20 }}
          animate={inView || reduce ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.6, ease: easeOut }}
        >
          <SectionEyebrow index="01" label="WHO I HELP" />
          <h2
            style={{ fontFamily: 'Layer, sans-serif' }}
            className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 md:text-4xl lg:text-5xl"
          >
            Two lanes, one problem
          </h2>
        </motion.div>

        <motion.p
          className="bg-[var(--amw-accent-soft)] ring-[var(--amw-accent)]/40 mx-auto mb-8 max-w-xl rounded-3xl px-6 py-3.5 text-center text-[15px] leading-6 text-zinc-900 ring-1 dark:text-zinc-50 md:mb-0 md:rounded-full"
          initial={reduce ? false : { opacity: 0, y: 20 }}
          animate={inView || reduce ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.6, delay: 0.15, ease: easeOut }}
        >
          An aging codebase and technical debt that slow releases, create bugs,
          and block AI work.
        </motion.p>

        <Fork drawn={inView} reduce={reduce} />

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {lanes.map((lane, index) => (
            <motion.div
              key={lane.tag}
              className="flex"
              initial={reduce ? false : { opacity: 0, y: 30 }}
              animate={inView || reduce ? { opacity: 1, y: 0 } : undefined}
              transition={{
                duration: 0.6,
                delay: reduce ? 0 : 1.3 + index * 0.1,
                ease: easeOut,
              }}
            >
              <PixelCard
                className="bg-[var(--amw-muted)] flex flex-1 flex-col gap-4 p-7 md:p-8"
                radius={16}
                gap={6}
                fade={0.78}
                opacity={0.6}
                glow={0.35}
                spotlight={0.4}
                intro={false}
                noFocus
              >
                <p className="flex items-center gap-3">
                  <span className="amw-mono bg-[var(--amw-accent-soft)] text-[var(--amw-accent-ink)] min-w-7 inline-flex h-7 items-center justify-center rounded-md px-1.5 text-xs font-semibold">
                    {lane.tag}
                  </span>
                  <span className="amw-kicker">{lane.kicker}</span>
                </p>
                <h3 className="text-xl font-medium tracking-tight text-zinc-900 dark:text-zinc-50 md:text-2xl">
                  {lane.title}
                </h3>
                <p className="text-[15px] leading-7 text-zinc-800 dark:text-zinc-200 md:text-base">
                  {lane.forWhom}
                </p>
                <p className="border-[var(--amw-line)] border-t border-dashed pt-4 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                  {lane.proof}
                </p>
              </PixelCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
