import { track } from '@vercel/analytics'

/* The public resume, in the two formats on offer. Word is the main one:
   applicant tracking systems read a plain .docx most reliably. The PDF is
   the same words, laid out for a person to read. */
export const RESUME_FILES = {
  docx: '/Alec-Mingione-AMWARE-Resume.docx',
  pdf: '/Alec-Mingione-AMWARE-Resume.pdf',
}

/* Where a download link sits. The endpoint refuses anything else, so the
   Resume downloads list cannot be filled with free text. */
export const RESUME_SOURCES = [
  'home-hero',
  'hire-header',
  'hire-contact',
  'contact-page',
]

export const RESUME_TRACK_PATH = '/get/resume'

/* Count one click: a row in the CMS list (Resume downloads) and a Vercel
   Analytics event. Only the format and the placement are sent, nothing
   about the visitor. Both are best-effort and never hold up the download:
   an ad blocker or a failed request must not surface as an error. */
export function trackResumeDownload(format, source) {
  try {
    track('resume_download', { format, source })
  } catch {
    /* analytics is best-effort by design */
  }
  try {
    const body = JSON.stringify({ format, source })
    if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
      navigator.sendBeacon(RESUME_TRACK_PATH, body)
    } else {
      fetch(RESUME_TRACK_PATH, {
        method: 'POST',
        body,
        keepalive: true,
      }).catch(() => {})
    }
  } catch {
    /* counting is best-effort by design */
  }
}
