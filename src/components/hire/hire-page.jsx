'use client'

import { ChevronDown } from 'lucide-react'
import { motion, useInView } from 'motion/react'
import { useCallback, useId, useRef, useState } from 'react'
import { useReducedMotion } from '@/components/AccessibilityProvider'
import Dither from '@/components/react-bits/dither'
import { HERO_DITHER } from '@/components/dither-presets'
import {
  IntroCallPill,
  RESUME_HREF,
  ResumeLink,
} from '@/components/landing/hire-actions'
import { SectionEyebrow } from '@/components/landing/section-eyebrow'
import { HIRE } from '@/content/site/hire'
import { GitHubIcon, LinkedInIcon } from '@/components/SocialIcons'
import { cn } from '@/lib/utils'

/* One small mono label on the header and one on the case study; every other
   section is introduced by a plain heading or by nothing at all. A label
   above every block reads as a template, not a page.

   /hire, to the messaging board: a dark dither header, the three pains as
   full-width rows, the at-a-glance table, what Alec takes on and how he
   works, the first 90 days on a rail, the rescue case study, two
   employer-side quotes, the objections, and the contact block. Every word
   is in content/site/hire.js. */

const easeOut = [0.16, 1, 0.3, 1]

const PROFILE_ICON = { LinkedIn: LinkedInIcon, GitHub: GitHubIcon }

const display = { fontFamily: 'Layer, sans-serif' }
/* Type scales with the viewport between a phone floor and a desktop ceiling,
   so a heading never jumps at a breakpoint and the h1 always outranks the
   h2s on a narrow screen. */
const h2 =
  'text-[length:clamp(1.5rem,1.15rem_+_1.75vw,2.25rem)] font-bold leading-tight tracking-tight text-zinc-900 dark:text-zinc-50'
const h3 =
  'text-xl font-medium tracking-tight text-zinc-900 dark:text-zinc-50 md:text-2xl'
const link =
  'text-[var(--amw-accent-ink)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--amw-accent-ink)]'

function Rise({ children, className, delay = 0, as = 'div' }) {
  const reduce = useReducedMotion()
  const Tag = motion[as]
  return (
    <Tag
      className={className}
      initial={reduce ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.7, delay, ease: easeOut }}
    >
      {children}
    </Tag>
  )
}

function Header() {
  const reduce = useReducedMotion()
  const words = HIRE.title.split(' ')
  return (
    <header className="amw-panel-dark relative overflow-hidden rounded-3xl bg-[#0b0b0f]">
      <div className="absolute inset-0" aria-hidden="true">
        <Dither
          {...HERO_DITHER}
          className="absolute inset-0"
          enableMouseInteraction={!reduce}
          intro={!reduce}
          disableAnimation={reduce}
        />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0b0b0f] via-[#0b0b0f]/95 to-[#0b0b0f]/80 md:via-[#0b0b0f]/90 md:to-[#0b0b0f]/40"
      />
      <div className="relative px-6 py-14 md:px-12 md:py-20">
        <p className="amw-eyebrow mb-6">
          <span aria-hidden="true">{'// '}</span>
          {HIRE.eyebrow}
        </p>
        <h1
          style={display}
          className="max-w-4xl text-[length:clamp(1.75rem,1.1rem_+_3.2vw,3rem)] font-bold leading-[1.08] tracking-tight text-zinc-50"
        >
          <span className="sr-only">{HIRE.title}</span>
          <span aria-hidden="true">
            {words.map((word, index) => (
              <motion.span
                key={index}
                className="inline-block"
                initial={
                  reduce ? false : { opacity: 0, y: 14, filter: 'blur(10px)' }
                }
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{
                  duration: 0.6,
                  delay: 0.08 + index * 0.06,
                  ease: easeOut,
                }}
              >
                {word}
                {index < words.length - 1 ? ' ' : ''}
              </motion.span>
            ))}
          </span>
        </h1>
        <motion.p
          className="mt-6 max-w-3xl text-base leading-7 text-zinc-300 md:text-lg md:leading-8"
          initial={reduce ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.85, ease: easeOut }}
        >
          {HIRE.intro}
        </motion.p>
        <motion.div
          className="mt-8 flex flex-col items-stretch gap-4 sm:flex-row sm:items-center"
          initial={reduce ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1, ease: easeOut }}
        >
          <IntroCallPill source="/hire" />
          <ResumeLink className="text-zinc-100" />
        </motion.div>
      </div>
    </header>
  )
}

function Pains() {
  return (
    <section aria-labelledby="hire-pains">
      <h2 id="hire-pains" className="sr-only">
        Problems I am brought in to fix
      </h2>
      <ol className="border-[var(--amw-line)] border-b border-dashed">
        {HIRE.pains.map((row, index) => (
          <Rise
            as="li"
            key={row.pain}
            delay={index * 0.08}
            className="border-[var(--amw-line)] hover:bg-[var(--amw-muted)] group -mx-4 grid grid-cols-1 gap-x-6 gap-y-3 rounded-xl border-t border-dashed px-4 py-7 transition-colors duration-300 md:grid-cols-2 md:gap-x-10"
          >
            <p className="group-hover:text-[var(--amw-accent-ink)] text-lg font-medium leading-7 tracking-tight text-zinc-900 transition-colors duration-300 dark:text-zinc-50 md:text-xl md:leading-8">
              {row.pain}
            </p>
            <p className="text-[15px] leading-7 text-zinc-600 transition-transform duration-500 group-hover:translate-x-1.5 motion-reduce:transform-none dark:text-zinc-400">
              {row.proof}
            </p>
          </Rise>
        ))}
      </ol>
    </section>
  )
}

function Glance() {
  const { contact } = HIRE
  /* A definition list, not a table: on a phone each term sits above its
     detail and nothing scrolls sideways; from `md` the two share a row. */
  const row =
    'group border-[var(--amw-line)] border-b border-dashed py-4 last:border-b-0 md:grid md:grid-cols-[13rem_minmax(0,1fr)] md:gap-x-6'
  const dt =
    'amw-kicker group-hover:text-[var(--amw-accent-ink)] transition-colors duration-300 md:pt-1'
  const dd =
    'group-hover:bg-[var(--amw-accent-soft)] mt-2 rounded-md text-[15px] leading-7 text-zinc-800 transition-colors duration-300 dark:text-zinc-200 md:-my-1 md:mt-0 md:px-3 md:py-1'
  return (
    <section aria-labelledby="hire-glance">
      <h2 id="hire-glance" style={display} className={h2}>
        At a glance
      </h2>
      <Rise className="bg-[var(--amw-muted)] mt-6 rounded-2xl px-5 py-2 sm:px-6 md:px-8">
        <dl>
          {HIRE.glance.map((item) => (
            <div key={item.term} className={row}>
              <dt className={dt}>{item.term}</dt>
              <dd className={dd}>{item.detail}</dd>
            </div>
          ))}
          <div className={row}>
            <dt className={dt}>Contact</dt>
            <dd className={dd}>
              Book Intro Call opens the calendar on this page. Email{' '}
              <a
                className={cn(link, 'break-words')}
                href={`mailto:${contact.email}`}
              >
                {contact.email}
              </a>
              . Phone{' '}
              <a
                className={cn(link, 'whitespace-nowrap')}
                href={contact.phoneHref}
              >
                {contact.phone}
              </a>
              .
            </dd>
          </div>
          <div className={row}>
            <dt className={dt}>Resume</dt>
            <dd className={dd}>
              <a className={link} href={RESUME_HREF} download>
                Download the public AMWARE resume (PDF)
              </a>
            </dd>
          </div>
          <div className={row}>
            <dt className={dt}>Profiles</dt>
            <dd className={dd}>
              <ul className="flex flex-wrap gap-2.5">
                {contact.profiles.map((profile) => {
                  const Icon = PROFILE_ICON[profile.network]
                  return (
                    <li key={profile.href}>
                      <a
                        href={profile.href}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`${profile.network}: ${profile.username}`}
                        className="bg-[var(--amw-card)] ring-[var(--amw-line)] hover:ring-[var(--amw-accent)] hover:text-[var(--amw-accent-ink)] min-h-11 group/profile focus-visible:outline-[var(--amw-accent-ink)] inline-flex items-center gap-2.5 rounded-full py-1.5 pl-1.5 pr-4 text-sm font-medium text-zinc-900 no-underline ring-1 transition duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 dark:text-zinc-100"
                      >
                        <span className="group-hover/profile:bg-[var(--amw-accent-soft)] flex h-8 w-8 items-center justify-center rounded-full bg-zinc-900/10 transition-colors duration-300 dark:bg-white/10">
                          <Icon
                            className="h-4 w-4 fill-current"
                            aria-hidden="true"
                          />
                        </span>
                        {profile.username}
                      </a>
                    </li>
                  )
                })}
              </ul>
            </dd>
          </div>
        </dl>
      </Rise>
    </section>
  )
}

function Work() {
  return (
    <section className="grid grid-cols-1 gap-12 md:grid-cols-2">
      <Rise>
        <h2 className={h3}>What I take on</h2>
        <ul className="mt-6 space-y-3">
          {HIRE.takeOn.map((item) => (
            <li
              key={item}
              className="flex gap-3 text-[15px] leading-7 text-zinc-800 dark:text-zinc-200"
            >
              <span className="amw-check mt-1.5 shrink-0" aria-hidden="true" />
              {item}
            </li>
          ))}
        </ul>
      </Rise>
      <Rise delay={0.1}>
        <h2 className={h3}>How I work</h2>
        <ul className="mt-6 space-y-4">
          {HIRE.howIWork.map((item) => (
            <li
              key={item}
              className="border-[var(--amw-line-strong)] hover:border-[var(--amw-accent)] border-l pl-4 text-[15px] leading-7 text-zinc-800 transition duration-300 hover:translate-x-1 motion-reduce:transform-none dark:text-zinc-200"
            >
              {item}
            </li>
          ))}
        </ul>
      </Rise>
    </section>
  )
}

function Ninety() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.4 })
  const reduce = useReducedMotion()
  const { phases, title } = HIRE.ninety
  return (
    <section aria-labelledby="hire-ninety">
      <h2 id="hire-ninety" style={display} className={h2}>
        {title}
      </h2>
      <div ref={ref} className="relative mt-10">
        {/* The rail fills left to right once, as the plan it stands for
            would: diagnostic, fixes, decision. */}
        <div
          aria-hidden="true"
          className="bg-[var(--amw-line)] absolute left-0 right-0 top-[5px] hidden h-px overflow-hidden md:block"
        >
          <motion.span
            className="bg-[var(--amw-accent)] absolute inset-0 origin-left"
            initial={false}
            animate={{ scaleX: inView || reduce ? 1 : 0 }}
            transition={{ duration: reduce ? 0 : 1.6, ease: easeOut }}
          />
        </div>
        <ol className="grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-8">
          {phases.map((phase, index) => (
            <motion.li
              key={phase.days}
              className="relative md:pt-8"
              initial={reduce ? false : { opacity: 0, y: 24 }}
              animate={inView || reduce ? { opacity: 1, y: 0 } : undefined}
              transition={{
                duration: 0.6,
                delay: reduce ? 0 : 0.2 + index * 0.45,
                ease: easeOut,
              }}
            >
              <span
                aria-hidden="true"
                className="bg-[var(--amw-accent)] ring-[var(--amw-accent-soft)] absolute left-0 top-0 hidden h-[11px] w-[11px] rounded-full ring-4 md:block"
              />
              <p className="amw-kicker">{phase.days}</p>
              <h3 className="mt-3 text-lg font-medium tracking-tight text-zinc-900 dark:text-zinc-50 md:text-xl">
                {phase.name}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {phase.items.map((item) => (
                  <li
                    key={item}
                    className="border-[var(--amw-line)] border-t border-dashed pt-2.5 text-sm leading-6 text-zinc-600 dark:text-zinc-400"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function useSpotlight() {
  const reduce = useReducedMotion()
  const follow = useCallback((event) => {
    const panel = event.currentTarget
    const box = panel.getBoundingClientRect()
    panel.style.setProperty('--mx', `${event.clientX - box.left}px`)
    panel.style.setProperty('--my', `${event.clientY - box.top}px`)
  }, [])
  return reduce ? undefined : follow
}

const spotlight =
  'relative overflow-hidden before:pointer-events-none before:absolute before:inset-0 before:opacity-0 before:transition-opacity before:duration-300 hover:before:opacity-100 before:bg-[radial-gradient(520px_circle_at_var(--mx,50%)_var(--my,50%),var(--amw-accent-soft),transparent_62%)]'

function CaseStudy() {
  const study = HIRE.caseStudy
  const follow = useSpotlight()
  return (
    <section aria-labelledby="hire-case">
      <SectionEyebrow index="01" label="CASE STUDY" />
      {/* TODO(Alec): the plan gives the case study no heading. "The rescue"
          is a plain placeholder; replace it with your own words. */}
      <h2 id="hire-case" style={display} className={h2}>
        The rescue
      </h2>
      <ul className="mt-5 flex flex-wrap gap-2">
        <li className="amw-chip">{study.employer}</li>
        {study.tags.map((item) => (
          <li key={item} className="amw-chip">
            {item}
          </li>
        ))}
      </ul>
      <Rise className="mt-8">
        <div
          onPointerMove={follow}
          className={cn(
            'bg-[var(--amw-muted)] rounded-3xl p-7 md:p-10',
            spotlight
          )}
        >
          <div className="relative space-y-5 text-base leading-7 text-zinc-800 dark:text-zinc-200 md:text-[17px] md:leading-8">
            {study.paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 24)}>{paragraph}</p>
            ))}
            <p className="border-[var(--amw-line)] border-t border-dashed pt-5 text-zinc-600 dark:text-zinc-400">
              <span className="text-[var(--amw-accent-ink)]">
                {study.lessonLabel}
              </span>{' '}
              {study.lesson}
            </p>
          </div>
        </div>
      </Rise>
    </section>
  )
}

function Voices({ voices }) {
  if (!voices.length) return null
  return (
    <section aria-labelledby="hire-voices">
      <h2 id="hire-voices" className="sr-only">
        From people I reported to
      </h2>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {voices.map((voice, index) => (
          <Rise
            as="figure"
            key={voice.name}
            delay={index * 0.1}
            className="bg-[var(--amw-muted)] flex flex-col gap-5 rounded-2xl p-7 transition-transform duration-500 hover:-translate-y-1 motion-reduce:transform-none md:p-8"
          >
            <blockquote className="text-base leading-7 text-zinc-800 dark:text-zinc-200">
              {voice.description}
            </blockquote>
            <figcaption className="mt-auto text-sm leading-6 text-zinc-600 dark:text-zinc-400">
              <span className="block font-medium text-zinc-900 dark:text-zinc-50">
                {voice.name}
              </span>
              {voice.role}
            </figcaption>
          </Rise>
        ))}
      </div>
    </section>
  )
}

function Question({ item, open, onToggle }) {
  const panelId = useId()
  return (
    <div className="border-[var(--amw-line)] border-b border-dashed last:border-b-0">
      <h3>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={panelId}
          className="focus-visible:outline-[var(--amw-accent-ink)] group flex w-full cursor-pointer items-center justify-between gap-6 py-5 text-left focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          <span className="group-hover:text-[var(--amw-accent-ink)] text-lg font-medium text-zinc-900 transition-colors duration-300 dark:text-zinc-50">
            {item.question}
          </span>
          <motion.span
            className="shrink-0 text-zinc-500"
            animate={{ rotate: open ? 180 : 0 }}
            transition={{ duration: 0.3, ease: easeOut }}
          >
            <ChevronDown className="h-5 w-5" aria-hidden="true" />
          </motion.span>
        </button>
      </h3>
      {/* Kept mounted when closed so the answers are in the server HTML that
          search engines read; `inert` keeps them out of the tab order. */}
      <motion.div
        id={panelId}
        initial={false}
        animate={
          open ? { height: 'auto', opacity: 1 } : { height: 0, opacity: 0 }
        }
        transition={{ duration: 0.3, ease: easeOut }}
        className="overflow-hidden"
        inert={!open}
      >
        <p className="pb-6 text-[15px] leading-7 text-zinc-600 dark:text-zinc-400">
          {item.answer}
        </p>
      </motion.div>
    </div>
  )
}

function Questions() {
  const [openIndex, setOpenIndex] = useState(0)
  return (
    <section
      aria-labelledby="hire-faq"
      className="grid grid-cols-1 gap-8 md:grid-cols-12 md:gap-12"
    >
      <div className="md:col-span-4">
        <div className="md:sticky md:top-28">
          <h2 id="hire-faq" style={display} className={h2}>
            Before you book
          </h2>
        </div>
      </div>
      <div className="md:col-span-8">
        {HIRE.faq.map((item, index) => (
          <Question
            key={item.question}
            item={item}
            open={openIndex === index}
            onToggle={() => setOpenIndex(openIndex === index ? null : index)}
          />
        ))}
      </div>
    </section>
  )
}

function Contact() {
  const { contact } = HIRE
  const follow = useSpotlight()
  return (
    <section
      aria-labelledby="hire-contact"
      onPointerMove={follow}
      className={cn(
        'bg-[var(--amw-muted)] flex flex-col gap-8 rounded-3xl p-7 md:flex-row md:items-center md:justify-between md:p-12',
        spotlight
      )}
    >
      <div className="relative max-w-xl">
        <h2 id="hire-contact" style={display} className={h2}>
          Book a 30-minute intro call
        </h2>
        <p className="mt-4 text-base leading-7 text-zinc-600 dark:text-zinc-400">
          Email{' '}
          <a className={link} href={`mailto:${contact.email}`}>
            {contact.email}
          </a>
          . Phone{' '}
          <a className={link} href={contact.phoneHref}>
            {contact.phone}
          </a>
          .
          <br />
          {contact.hours}
        </p>
      </div>
      <div className="relative flex flex-col items-stretch gap-4 sm:flex-row md:flex-col">
        <IntroCallPill source="/hire contact block" />
        <ResumeLink />
      </div>
    </section>
  )
}

export function HirePage({ voices = [] }) {
  return (
    /* Side padding grows with the page frame (32px in from `sm`, 64px from
       `lg`) so the rows that bleed 16px into the gutter still stay inside it. */
    <div className="amw px-6 pb-8 pt-10 sm:px-14 sm:pt-16 lg:px-24">
      <div className="mx-auto flex max-w-5xl flex-col gap-24 md:gap-28">
        <Header />
        <Pains />
        <Glance />
        <Work />
        <Ninety />
        <CaseStudy />
        <Voices voices={voices} />
        <Questions />
        <Contact />
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Stack: {HIRE.stack}
        </p>
      </div>
    </div>
  )
}
