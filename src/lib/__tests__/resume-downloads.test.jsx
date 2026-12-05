import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('@vercel/analytics', () => ({ track: vi.fn() }))

import { track } from '@vercel/analytics'
import { RESUME_TRACK_PATH, trackResumeDownload } from '../resume-downloads'

describe('trackResumeDownload', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    track.mockReset()
  })

  it('sends the analytics event and the beacon', () => {
    const sendBeacon = vi.fn()
    vi.stubGlobal('navigator', { sendBeacon })
    trackResumeDownload('docx', 'home-hero')
    expect(track).toHaveBeenCalledWith('resume_download', {
      format: 'docx',
      source: 'home-hero',
    })
    expect(sendBeacon).toHaveBeenCalledWith(
      RESUME_TRACK_PATH,
      JSON.stringify({ format: 'docx', source: 'home-hero' })
    )
  })

  it('never throws when analytics or the beacon fail', () => {
    track.mockImplementation(() => {
      throw new Error('blocked')
    })
    vi.stubGlobal('navigator', {
      sendBeacon: () => {
        throw new Error('blocked')
      },
    })
    expect(() => trackResumeDownload('pdf', 'hire-header')).not.toThrow()
  })
})
