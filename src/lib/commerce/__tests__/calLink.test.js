import { describe, expect, it } from 'vitest'

import { calLinkFromUrl, introCallMinutes } from '../calLink'

describe('calLinkFromUrl', () => {
  it('extracts the link and names the namespace after the event type', () => {
    expect(calLinkFromUrl('https://cal.com/amware/on-demand-outcome')).toEqual({
      link: 'amware/on-demand-outcome',
      namespace: 'on-demand-outcome',
    })
  })

  it('tolerates a trailing slash and a www or app host', () => {
    expect(calLinkFromUrl('https://www.cal.com/amware/intro/')?.link).toBe(
      'amware/intro'
    )
    expect(calLinkFromUrl('https://app.cal.com/amware/intro')?.namespace).toBe(
      'intro'
    )
  })

  it('refuses anything that is not a bookable Cal.com event', () => {
    expect(calLinkFromUrl(null)).toBeNull()
    expect(calLinkFromUrl('')).toBeNull()
    expect(calLinkFromUrl('not a url')).toBeNull()
    expect(calLinkFromUrl('https://calendly.com/amware/intro')).toBeNull()
    expect(calLinkFromUrl('https://cal.com/amware')).toBeNull()
    expect(calLinkFromUrl('https://evilcal.com/amware/intro')).toBeNull()
  })
})

/* The lengths are the Cal.com events' own (checked 2026-12-05). A card that
   says "15 min" over a button booking a 30-minute call is a small lie. */
describe('introCallMinutes', () => {
  it('is 30 for the consulting intro call and when no event is known', () => {
    const intro = calLinkFromUrl('https://cal.com/amware/intro-call')
    expect(introCallMinutes(intro)).toBe(30)
    expect(introCallMinutes(null)).toBe(30)
    expect(introCallMinutes(undefined)).toBe(30)
  })

  it('is 15 for the Build & support intro call', () => {
    const build = calLinkFromUrl('https://cal.com/amware/build-intro-call')
    expect(introCallMinutes(build)).toBe(15)
  })
})
