'use client'

import { BookCallButton } from '@/components/commerce/BookCallButton'

/* "Book Intro Call": the one booking action on the hiring pages. It opens
   the 30-minute intro call in the Cal.com popup, and is a plain link to the
   same event (new tab) whenever the embed has not loaded. */

export const INTRO_CALL_LINK = 'amware/intro-call'
export const INTRO_CALL_URL = 'https://cal.com/' + INTRO_CALL_LINK

export function BookIntroCall({
  className,
  source,
  children = 'Book Intro Call',
}) {
  return (
    <BookCallButton
      calLink={INTRO_CALL_LINK}
      namespace="intro-call"
      serviceName="Intro call"
      notes={source ? `From ${source}` : undefined}
      fallbackHref={INTRO_CALL_URL}
      className={className}
    >
      {children}
    </BookCallButton>
  )
}
