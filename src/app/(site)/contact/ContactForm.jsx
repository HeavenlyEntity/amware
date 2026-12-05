'use client'

import { identity } from '@/content/site/identity'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ChevronRight, Clock, MapPin, MessageSquare } from 'lucide-react'
import { motion } from 'motion/react'
import { GitHubIcon, LinkedInIcon, TwitterIcon } from '@/components/SocialIcons'
import { SectionEyebrow } from '@/components/landing/section-eyebrow'
import { ContactCaptcha } from '@/components/ContactCaptcha'
import { useContactSubmit } from './use-contact-submit'
import { IntroCallPill, RESUME_HREF } from '@/components/landing/hire-actions'

/* Contact page in the "minimal" landing template's grammar: a centred
   section header, soft muted panels, template-style inputs, and the
   chevron-circle primary action. Submission still posts to
   /api/contact-submissions (Payload + Resend) and lands on /thank-you. */

const easeOut = [0.16, 1, 0.3, 1]

const fadeInUp = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.3 },
  transition: { duration: 0.8, ease: easeOut },
}

const details = [
  {
    icon: MapPin,
    title: 'Phoenix, Arizona',
    copy: 'Remote first. I work with teams everywhere.',
  },
  {
    icon: Clock,
    title: 'Replies within 24 to 48 hours',
    copy: 'Mon to Fri, 9am to 5pm MST (Arizona, no daylight saving).',
  },
  {
    icon: MessageSquare,
    title: 'Every message reaches me',
    copy: 'No forms into the void. I read and answer each one myself.',
  },
]

const socialLinks = [
  {
    label: 'Follow on X',
    icon: TwitterIcon,
    href: 'https://x.com/AmwareDotDev',
  },
  {
    label: 'Follow on LinkedIn',
    icon: LinkedInIcon,
    href: identity.linkedin,
  },
  {
    label: 'Follow on GitHub',
    icon: GitHubIcon,
    href: 'https://github.com/HeavenlyEntity',
  },
]

const fieldClasses =
  'border-[var(--amw-line-strong)] bg-[var(--amw-card)] focus:border-[var(--amw-accent)] focus:ring-[var(--amw-accent)]/20 w-full min-w-0 appearance-none rounded-md border px-3.5 py-3 text-base text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-4 dark:text-zinc-100 dark:placeholder:text-zinc-500 sm:text-sm'

function Field({ id, label, hint, required, children }) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
      >
        {label}
        {required && (
          <span
            className="text-[var(--amw-accent-ink)] ml-1"
            aria-hidden="true"
          >
            *
          </span>
        )}
      </label>
      {children}
      {hint && (
        <p
          id={`${id}-hint`}
          className="mt-2 text-xs text-zinc-500 dark:text-zinc-400"
        >
          {hint}
        </p>
      )}
    </div>
  )
}

/* Copy variants per entry point. The Founders' Desk offer review has its
   own page and form (offer-review/OfferReviewForm.jsx); it shares only the
   send path, through `useContactSubmit`. */
const TOPICS = {
  default: {
    eyebrow: 'OPEN A LINE',
    title: 'Let’s Talk Shop',
    lead: 'A question, a proposal, or just a hello. Send it over and I will get back to you.',
    subject: undefined,
    message: undefined,
    ack: null,
  },
  /* A license holder who has outgrown Team. The page behind it passes the
     subject with their kit and tier in it, so this is only the fallback for
     a link that arrives without them. */
  enterprise: {
    eyebrow: 'ENTERPRISE',
    title: 'Talk about Enterprise',
    lead: 'Tell me what you need beyond Team’s developers and NetSuite accounts. Your kit and tier are already in the subject.',
    subject: 'WareKit Enterprise',
    message: undefined,
    ack: null,
  },
}

/* `initialSubject` is for a page that knows more than its topic does, such as
   the Enterprise page naming a kit and a tier. It is only where the field
   starts: the visitor can still edit it. The topic list stays fixed, so a
   URL cannot invent a heading. */
export default function ContactForm({ topic = 'default', initialSubject }) {
  const copy = TOPICS[topic] ?? TOPICS.default
  const router = useRouter()
  const [subject, setSubject] = useState(initialSubject ?? copy.subject ?? '')
  const [message, setMessage] = useState(copy.message ?? '')
  const goThankYou = () => router.push('/thank-you')
  const {
    submitting,
    error,
    captchaToken,
    setCaptchaToken,
    captchaAttempt,
    submit,
  } = useContactSubmit({ onSuccess: goThankYou })

  function handleSubmit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    submit({
      name: form.get('name'),
      email: form.get('email'),
      subject: form.get('subject'),
      message: form.get('message'),
    })
  }

  return (
    <div className="amw">
      {/* Wider side padding between `sm` and `xl` keeps the panels inside
          the page frame, which sits 32px then 64px in at those widths. */}
      <section className="min-[400px]:px-6 sm:max-lg:px-12 lg:max-xl:px-24 px-0 py-16 md:py-24">
        <div className="mx-auto max-w-6xl">
          <motion.div className="mb-12 text-center md:mb-16" {...fadeInUp}>
            <SectionEyebrow index="00" label={copy.eyebrow} />
            <h1
              style={{ fontFamily: 'Layer, sans-serif' }}
              className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 md:text-4xl lg:text-5xl"
            >
              {copy.title}
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-lg text-zinc-600 dark:text-zinc-400">
              {copy.lead}
            </p>
            {copy.ack && <p className="amw-kicker mt-4">{copy.ack}</p>}
          </motion.div>

          {/* The fast paths, above the form: the intro call, the address,
              the hours, and the resume for recruiters. The phone number is
              deliberately absent; it is on /hire only. */}
          {topic === 'default' && (
            <motion.div
              className="bg-[var(--amw-muted)] mb-6 flex flex-col gap-6 rounded-2xl p-6 md:mb-8 md:flex-row md:items-center md:justify-between md:p-8"
              {...fadeInUp}
            >
              <div className="space-y-2 text-base leading-7 text-zinc-700 dark:text-zinc-300">
                <p>
                  <span className="font-medium text-zinc-900 dark:text-zinc-50">
                    Fastest:
                  </span>{' '}
                  Book Intro Call.
                </p>
                <p>
                  Email{' '}
                  <a
                    className="text-[var(--amw-accent-ink)] underline underline-offset-4"
                    href={'mailto:' + identity.email}
                  >
                    {identity.email}
                  </a>
                  .
                </p>
                <p>
                  Hours: 9am-5pm Monday through Friday, Arizona time (MST). I
                  reply within 24-48 hours.
                </p>
                <p className="text-zinc-600 dark:text-zinc-400">
                  Recruiters and agencies: my resume is{' '}
                  <a
                    className="text-[var(--amw-accent-ink)] underline underline-offset-4"
                    href={RESUME_HREF}
                    download
                  >
                    here
                  </a>{' '}
                  and the at-a-glance table is on{' '}
                  <Link
                    className="text-[var(--amw-accent-ink)] underline underline-offset-4"
                    href="/hire"
                  >
                    /hire
                  </Link>
                  .
                </p>
              </div>
              <IntroCallPill source="the contact page" className="shrink-0" />
            </motion.div>
          )}

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-8">
            {/* Details column */}
            <div className="flex flex-col gap-4 md:gap-6">
              {details.map((item, index) => {
                const Icon = item.icon
                return (
                  <motion.div
                    key={item.title}
                    className="bg-[var(--amw-muted)] flex gap-4 rounded-2xl p-6"
                    {...fadeInUp}
                    transition={{ ...fadeInUp.transition, delay: index * 0.1 }}
                  >
                    <span
                      className="border-[var(--amw-line)] bg-[var(--amw-card)] text-[var(--amw-accent-ink)] inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border"
                      aria-hidden="true"
                    >
                      <Icon className="h-4 w-4" strokeWidth={1.75} />
                    </span>
                    <div>
                      <h2 className="text-base font-medium tracking-tight text-zinc-900 dark:text-zinc-100">
                        {item.title}
                      </h2>
                      <p className="mt-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                        {item.copy}
                      </p>
                    </div>
                  </motion.div>
                )
              })}

              <motion.div
                className="bg-[var(--amw-muted)] flex items-center justify-between gap-4 rounded-2xl p-6"
                {...fadeInUp}
                transition={{ ...fadeInUp.transition, delay: 0.3 }}
              >
                <p className="amw-kicker">Elsewhere</p>
                <div className="flex items-center gap-3">
                  {socialLinks.map(({ label, icon: Icon, href }) => (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:bg-[var(--amw-accent)] hover:text-zinc-950 flex h-10 w-10 items-center justify-center rounded-full bg-zinc-900/10 text-zinc-800 transition-all duration-300 hover:scale-110 motion-reduce:hover:scale-100 dark:bg-white/10 dark:text-zinc-200"
                      aria-label={label}
                    >
                      <Icon className="h-4 w-4 fill-current" />
                    </a>
                  ))}
                </div>
              </motion.div>
            </div>

            {/* Form column */}
            <motion.form
              onSubmit={handleSubmit}
              className="bg-[var(--amw-muted)] min-[400px]:px-6 rounded-2xl px-2 py-6 md:p-8"
              {...fadeInUp}
              transition={{ ...fadeInUp.transition, delay: 0.1 }}
            >
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <Field id="contact-name" label="Name" required>
                  <input
                    id="contact-name"
                    type="text"
                    name="name"
                    required
                    autoComplete="name"
                    placeholder="Your name"
                    className={fieldClasses}
                  />
                </Field>
                <Field id="contact-email" label="Email" required>
                  <input
                    id="contact-email"
                    type="email"
                    name="email"
                    required
                    autoComplete="email"
                    placeholder="you@example.com"
                    className={fieldClasses}
                  />
                </Field>
              </div>

              <div className="mt-6">
                <Field id="contact-subject" label="Subject">
                  <input
                    id="contact-subject"
                    type="text"
                    name="subject"
                    value={subject}
                    onChange={(event) => setSubject(event.target.value)}
                    placeholder="What is this about?"
                    className={fieldClasses}
                  />
                </Field>
              </div>

              <div className="mt-6">
                <Field
                  id="contact-message"
                  label="Message"
                  required
                  hint="A sentence or two on what you are building, and where you are stuck, is plenty."
                >
                  <textarea
                    id="contact-message"
                    name="message"
                    required
                    rows={message ? 14 : 6}
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    aria-describedby="contact-message-hint"
                    placeholder="Tell me a little about it"
                    className={`${fieldClasses} resize-y`}
                  />
                </Field>
              </div>

              <ContactCaptcha key={captchaAttempt} onToken={setCaptchaToken} />

              {error && (
                <p
                  role="alert"
                  className="mt-6 rounded-md border border-red-500/30 bg-red-500/5 px-4 py-3 text-sm text-red-700 dark:text-red-400"
                >
                  {error}
                </p>
              )}

              <div className="mt-8 flex flex-col-reverse items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  You will get a confirmation by email right away.
                </p>
                <button
                  type="submit"
                  disabled={submitting || !captchaToken}
                  aria-busy={submitting}
                  className="bg-[var(--amw-accent)] text-zinc-950 group inline-flex w-full items-center justify-center gap-3 rounded-md py-3 pl-5 pr-3 font-medium transition-all duration-500 ease-out hover:rounded-[50px] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:rounded-md disabled:hover:shadow-none sm:w-auto"
                >
                  <span aria-live="polite">
                    {submitting
                      ? 'Sending'
                      : captchaToken
                      ? 'Send Message'
                      : 'Complete CAPTCHA to Send'}
                  </span>
                  <span className="text-zinc-950 flex h-10 w-10 items-center justify-center rounded-full bg-white transition-all duration-300 group-hover:scale-110 group-disabled:scale-100 dark:bg-zinc-900 dark:text-zinc-50">
                    <ChevronRight
                      className={`relative left-px h-4 w-4 ${
                        submitting ? 'animate-pulse' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </span>
                </button>
              </div>
            </motion.form>
          </div>

          {/* Other ways in, in the template's link-card language. */}
          <motion.div
            className="mt-6 grid grid-cols-1 gap-6 md:mt-8 md:grid-cols-2"
            {...fadeInUp}
            transition={{ ...fadeInUp.transition, delay: 0.2 }}
          >
            {[
              {
                href: '/services',
                title: 'Need a CTO on call?',
                copy: 'See how an engagement works and what the first month looks like.',
                label: 'Work with me',
              },
              {
                href: '/products',
                title: 'Rather start building today?',
                copy: 'The boilerplates ship the same foundations I start my own products from.',
                label: 'Browse boilerplates',
              },
            ].map((card) => (
              <Link
                key={card.href}
                href={card.href}
                className="border-[var(--amw-line)] bg-[var(--amw-card)] hover:border-[var(--amw-accent)] group flex items-center justify-between gap-6 rounded-2xl border p-6 no-underline transition-colors duration-300"
              >
                <div>
                  <h2 className="text-lg font-medium tracking-tight text-zinc-900 dark:text-zinc-100">
                    {card.title}
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {card.copy}
                  </p>
                  <p className="text-[var(--amw-accent-ink)] mt-3 text-sm font-medium">
                    {card.label}
                  </p>
                </div>
                <span className="bg-[var(--amw-accent)] text-zinc-950 flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-all duration-300 group-hover:scale-110 motion-reduce:group-hover:scale-100">
                  <ChevronRight
                    className="relative left-px h-4 w-4"
                    aria-hidden="true"
                  />
                </span>
              </Link>
            ))}
          </motion.div>
        </div>
      </section>
    </div>
  )
}
