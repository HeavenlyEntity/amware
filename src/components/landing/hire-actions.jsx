'use client'

import { ChevronRight, Download } from 'lucide-react'
import { BookIntroCall } from '@/components/commerce/BookIntroCall'
import { cn } from '@/lib/utils'

/* The two actions a hiring manager needs, styled once so the hero, /hire and
   the contact page cannot drift apart: the accent chevron pill that books the
   intro call, and the outlined link that downloads the public resume. */

export const RESUME_HREF = '/Alec-Mingione-AMWARE-Resume.pdf'

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--amw-accent-ink)]'

export function IntroCallPill({ source, className }) {
  return (
    <BookIntroCall
      source={source}
      className={cn(
        'bg-[var(--amw-accent)] text-zinc-950 group inline-flex cursor-pointer items-center justify-center gap-3 rounded-md py-3 pl-5 pr-3 font-medium no-underline shadow-lg transition-all duration-500 ease-out hover:rounded-[50px] hover:shadow-xl active:scale-[0.98] motion-reduce:transition-none',
        focusRing,
        className
      )}
    >
      <span>Book Intro Call</span>
      <span className="text-zinc-950 flex h-10 w-10 items-center justify-center rounded-full bg-white transition-transform duration-300 group-hover:scale-110 motion-reduce:transition-none dark:bg-zinc-900 dark:text-zinc-50">
        <ChevronRight className="relative left-px h-4 w-4" aria-hidden="true" />
      </span>
    </BookIntroCall>
  )
}

export function ResumeLink({ className, children = 'Download my resume' }) {
  return (
    <a
      href={RESUME_HREF}
      download
      className={cn(
        'border-[var(--amw-line-strong)] hover:border-[var(--amw-accent)] hover:text-[var(--amw-accent-ink)] min-h-11 group inline-flex items-center justify-center gap-2.5 rounded-md border px-5 py-3 font-medium text-zinc-900 no-underline transition-colors duration-300 active:scale-[0.98] dark:text-zinc-100',
        focusRing,
        className
      )}
    >
      <Download
        className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5 motion-reduce:transition-none"
        aria-hidden="true"
      />
      <span>{children}</span>
    </a>
  )
}
