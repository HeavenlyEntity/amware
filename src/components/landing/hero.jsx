'use client'

import { useReducedMotion } from '@/components/AccessibilityProvider'

import { motion } from 'motion/react'
import Image from 'next/image'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import RotatingCards from './rotating-cards'
import coverGearz from '@/images/projects/gearz-mockup.webp'
import coverCelestial from '@/images/projects/celestial-cover.png'
import portKingdomKode from '@/images/photos/kingdom-kode-port.webp'
import coverConventionSuite from '@/images/projects/conventionsuite-cover-v4.png'
import mockupMipi from '@/images/photos/MiPi-mockup.webp'
import coverPortalGen from '@/images/projects/portalgen-cover.png'
import coverNeatsuite from '@/images/projects/neatsuite-cover.png'
import coverAuthjs from '@/images/projects/authjs-cover.png'
import coverChamoji from '@/images/projects/chamoji-cover.webp'
import coverWindstone from '@/images/projects/windstone-cover.png'
import siteFuriousFroth from '@/images/photos/furious-froth-site.webp'
import { useMediaQuery } from '@/hooks/use-client-value'
import { IntroCallPill, ResumeLink } from './hire-actions'
import { EmployerMarks, employerLogos } from './employer-marks'
import { LogoCloudWithSwapAnimation } from './logo-cloud-with-swap-animation'

const DitherCursor = dynamic(() => import('./dither-cursor'), { ssr: false })

/* Layout from the "minimal" landing template (components/hero.tsx), copy
   from the hiring messaging plan: a role-first headline that blurs in letter
   by letter, the positioning line with the two lanes highlighted, the intro
   call and resume actions, the rotating ring of project covers, then who
   Alec is and where he has shipped. The dither cursor only renders on
   desktop while the headline is in view, and never under reduced motion. */

const easeOut = [0.16, 1, 0.3, 1]
const headlineText = 'Fractional CTO for the software your business runs on'

const roles = [
  'Fractional CTO',
  'Interim VP Engineering',
  'Contract and part-time',
  'Phoenix, 9am-5pm MST',
]

/* Words with their letters and the index of their first letter in the
   whole line, so the stagger runs across the sentence, not per word. */
const headlineWords = headlineText.split(' ').reduce((words, text) => {
  const start = words.length
    ? words[words.length - 1].start + words[words.length - 1].chars.length + 1
    : 0
  return [...words, { chars: text.split(''), start }]
}, [])

const cardData = [
  { label: 'Gearz', image: coverGearz },
  { label: 'Celestial Studio Salon', image: coverCelestial },
  { label: 'Kingdom Kode', image: portKingdomKode },
  { label: 'ConventionSuite', image: coverConventionSuite },
  { label: 'MiPi', image: mockupMipi },
  { label: 'PortalGen', image: coverPortalGen },
  { label: '@neatsuite/http', image: coverNeatsuite },
  { label: 'Auth.js NetSuite', image: coverAuthjs },
  { label: 'Chamoji', image: coverChamoji },
  { label: 'Windstone', image: coverWindstone },
  { label: 'Furious Froth', image: siteFuriousFroth },
]

const carouselCards = cardData.map((card, index) => ({
  id: index + 1,
  content: (
    <div className="flex h-full flex-col p-2">
      <div className="relative flex-1 overflow-hidden rounded-b-full rounded-t-sm">
        <Image
          src={card.image}
          alt={card.label}
          fill
          sizes="350px"
          className="object-cover grayscale"
        />
      </div>
      <div className="px-1 pt-3 text-center">
        <span className="amw-mono text-xs font-medium">{card.label}</span>
      </div>
    </div>
  ),
}))

/* Inline, not inline-block: a highlighted phrase longer than a phone line
   must wrap like the sentence around it, each line keeping its own padded
   box, with the full stop staying on the last word. The pill shape is for
   widths where the phrase fits on one line. */
function Highlight({ children, pill = false }) {
  return (
    <span
      className={`bg-[var(--amw-accent-soft)] box-decoration-clone px-2 py-1 text-zinc-900 dark:text-zinc-50 ${
        pill ? 'rounded-md md:rounded-full md:px-4' : 'rounded-md'
      }`}
    >
      {children}
    </span>
  )
}

export function Hero() {
  const sectionRef = useRef(null)
  const headlineRef = useRef(null)
  const [isVisible, setIsVisible] = useState(false)
  const [shouldRender, setShouldRender] = useState(false)
  const [opacity, setOpacity] = useState(0)
  /* Server assumes the conservative case (small screen, reduced motion) and
     the client corrects on its first post-hydration render. */
  const isMobile = useMediaQuery('(max-width: 767px)', true)
  const reduceMotion = useReducedMotion()
  const opacityRef = useRef(0)
  const animationRef = useRef(null)

  useEffect(() => {
    const headline = headlineRef.current
    if (!headline) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return
        setIsVisible(entry.isIntersecting)
        if (entry.isIntersecting) setShouldRender(true)
      },
      { threshold: 0, rootMargin: '-10% 0px -10% 0px' }
    )

    observer.observe(headline)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const targetOpacity = isVisible ? 1 : 0

    const animate = () => {
      const diff = targetOpacity - opacityRef.current
      const step = diff * 0.02

      if (Math.abs(diff) > 0.001) {
        opacityRef.current += step
        setOpacity(opacityRef.current)
        animationRef.current = requestAnimationFrame(animate)
      } else {
        opacityRef.current = targetOpacity
        setOpacity(targetOpacity)
        if (targetOpacity === 0) setShouldRender(false)
      }
    }

    if (animationRef.current) cancelAnimationFrame(animationRef.current)
    animationRef.current = requestAnimationFrame(animate)

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current)
    }
  }, [isVisible])

  return (
    <section
      ref={sectionRef}
      className="min-h-dvh relative flex flex-col items-center justify-start overflow-hidden px-6 pt-10 sm:pt-20"
    >
      {!isMobile && !reduceMotion && shouldRender && (
        <DitherCursor opacity={opacity} />
      )}
      <div ref={headlineRef} className="relative z-10 mx-auto md:text-center">
        <p className="amw-mono mb-6 text-xs text-zinc-500 dark:text-zinc-400 md:text-center">
          <span className="text-[var(--amw-accent-ink)]">$</span> amware boot
          --profile alec.mingione
        </p>
        <h1
          style={{ fontFamily: 'Layer, sans-serif' }}
          className="mx-auto mb-8 max-w-5xl text-[length:clamp(2rem,1.1rem_+_4.4vw,4.5rem)] font-bold leading-[1.05] tracking-tighter text-zinc-900 dark:text-zinc-50"
        >
          <span className="sr-only">{headlineText}</span>
          {/* Letters animate one by one, but a line may only break between
              words. Each letter used to be its own inline-block with nothing
              holding a word together, and the browser is free to break a
              line between any two inline-blocks: at some widths that split
              "Something" into "Som" and "ething". Each word is now one
              unbreakable box of letters, with an ordinary space between
              words for the line to break on. */}
          <span aria-hidden="true">
            {headlineWords.map((word, w) => (
              <span key={w}>
                {w > 0 ? ' ' : null}
                <span className="inline-block whitespace-nowrap">
                  {word.chars.map((char, c) => (
                    <motion.span
                      key={c}
                      initial={
                        reduceMotion
                          ? { opacity: 1, filter: 'blur(0px)' }
                          : { opacity: 0, filter: 'blur(10px)' }
                      }
                      animate={{ opacity: 1, filter: 'blur(0px)' }}
                      transition={{
                        duration: 0.4,
                        delay: (word.start + c) * 0.018,
                        ease: 'easeOut',
                      }}
                      className="inline-block"
                    >
                      {char}
                    </motion.span>
                  ))}
                </span>
              </span>
            ))}
          </span>
        </h1>
        <motion.p
          initial={reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.8,
            delay: 0.8,
            ease: 'easeOut',
          }}
          className="mx-auto mt-6 max-w-3xl text-[length:clamp(1.125rem,0.95rem_+_0.85vw,1.5rem)] leading-[1.8] tracking-tight text-zinc-600 dark:text-zinc-400"
        >
          I help founders and operators modernize the software their business
          runs on, whether it&rsquo;s <Highlight>the SaaS they sell</Highlight>{' '}
          or{' '}
          <Highlight pill>the internal platform their team lives in</Highlight>.
        </motion.p>

        <motion.div
          initial={reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1, ease: easeOut }}
          className="mt-10 flex flex-col items-stretch gap-4 sm:flex-row sm:items-center md:justify-center"
        >
          <IntroCallPill source="the homepage hero" />
          <ResumeLink source="home-hero" />
        </motion.div>
        <motion.p
          initial={reduceMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 1.15, ease: easeOut }}
          className="mt-6 md:text-center"
        >
          <Link
            href="/hire"
            className="text-[var(--amw-accent-ink)] min-h-11 focus-visible:outline-[var(--amw-accent-ink)] group inline-flex items-center gap-1.5 text-[15px] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            For hiring managers and recruiters
            <span
              aria-hidden="true"
              className="transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none"
            >
              →
            </span>
          </Link>
        </motion.p>
      </div>

      {/* Carousel */}
      <div
        className="h-100 sm:h-125 md:h-137.5 lg:h-150 xl:h-175 relative mt-2 w-full overflow-hidden"
        aria-hidden="true"
        style={{
          maskImage:
            'linear-gradient(to bottom, black 0%, black 60%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to bottom, black 0%, black 60%, transparent 100%)',
        }}
      >
        <div className="top-25 sm:top-30 lg:top-35 absolute left-1/2 -translate-x-1/2 xl:top-40">
          <div className="origin-top scale-[0.6] lg:scale-[0.7] xl:scale-100">
            <RotatingCards
              cards={carouselCards}
              radius={1000}
              cardClassName="rounded-md"
              cardWidth={350}
              cardHeight={275}
              duration={100}
              pauseOnHover={true}
              autoPlay={!reduceMotion}
              initialRotation={-90}
              showTrackLine={true}
              trackLineOffset={25}
            />
          </div>
        </div>
      </div>

      <motion.div
        className="relative z-10 mx-auto w-full max-w-5xl pb-24"
        initial={reduceMotion ? false : { opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.8, ease: easeOut }}
      >
        <ul className="flex flex-wrap gap-2">
          {roles.map((role, index) => (
            <li
              key={role}
              className={`amw-chip ${index === 0 ? 'amw-chip--accent' : ''}`}
            >
              {role}
            </li>
          ))}
        </ul>
        <p className="mt-6 max-w-3xl text-base leading-7 text-zinc-700 dark:text-zinc-300 md:text-lg md:leading-8">
          I am Alec Mingione. I am CTO of EdenKode, where I lead 20+ employees
          and contractors and own a technology budget of up to $650K. Before
          that I spent 4.5 years at NewGen Business Solutions and shipped
          enterprise software at Charles Schwab. I clear technical debt, set up
          release automation and give your AI roadmap a plan, starting with a
          30-day technology diagnostic.
        </p>
        {/* Four marks at a time, swapping. With motion reduced or paused
            (the server's assumption too) it is the still row of all seven. */}
        {reduceMotion ? (
          <EmployerMarks className="border-[var(--amw-line)] mt-10 border-t border-dashed pt-10" />
        ) : (
          <LogoCloudWithSwapAnimation
            logos={employerLogos}
            className="border-[var(--amw-line)] mt-10 border-t border-dashed pt-10"
          />
        )}
      </motion.div>
    </section>
  )
}
