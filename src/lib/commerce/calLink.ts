/*
 * A service's booking link is stored as the full Cal.com URL, because that
 * is what a person pastes into the admin. The embed wants the part after the
 * host -- `amware/on-demand-outcome` -- and a namespace to keep its state
 * separate from any other embed on the page. The last path segment is that
 * namespace: it names the event type, which is exactly the thing being
 * booked.
 *
 * Anything that is not a Cal.com URL returns null, and the card falls back
 * to a plain link. A booking link on another service still works; it just
 * cannot report the booking back.
 */
export type CalLink = { link: string; namespace: string }

/* How long each free intro call is, as its Cal.com event is set up (checked
   2026-12-05): the consulting intro call is 30 minutes, the Build & support
   one is 15. Copy that names a length reads it from here, keyed on the
   event the button actually books, so a card can never promise a different
   call from the one its button opens. Change the event in Cal.com, then
   change it here. */
export const INTRO_CALL_MINUTES = 30
const MINUTES_BY_EVENT: Record<string, number> = { 'build-intro-call': 15 }

export function introCallMinutes(booking?: CalLink | null): number {
  return (booking && MINUTES_BY_EVENT[booking.namespace]) || INTRO_CALL_MINUTES
}

export function calLinkFromUrl(url?: string | null): CalLink | null {
  if (!url) return null
  let parsed: URL
  try {
    parsed = new URL(url)
  } catch {
    return null
  }
  if (!/^(www\.|app\.)?cal\.com$/i.test(parsed.hostname)) return null

  const link = parsed.pathname.replace(/^\/+|\/+$/g, '')
  const segments = link.split('/').filter(Boolean)
  // user/event-type at minimum; a bare profile page is not bookable.
  if (segments.length < 2) return null

  return { link, namespace: segments[segments.length - 1] }
}
