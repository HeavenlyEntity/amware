import { after } from 'next/server'

import { getPayloadClient } from '@/lib/getPayloadClient'
import { RESUME_FILES, RESUME_SOURCES } from '@/lib/resume-downloads'

export const dynamic = 'force-dynamic'

const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse/i

/* Counts one click on a resume download link in the Resume downloads list.
   The browser sends this as a beacon beside the download itself, so the
   answer is always an empty 204 and the row is written after the response:
   a slow or failed write can never be seen by the visitor. Only a known
   format and a known placement are accepted. */
export async function POST(req: Request) {
  const done = new Response(null, { status: 204 })

  if (BOT.test(req.headers.get('user-agent') ?? '')) return done

  let body: { format?: unknown; source?: unknown }
  try {
    const raw = await req.text()
    if (raw.length > 256) return done
    body = JSON.parse(raw)
  } catch {
    return done
  }

  const { format, source } = body ?? {}
  if (format !== 'docx' && format !== 'pdf') return done
  if (!(format in RESUME_FILES)) return done
  if (typeof source !== 'string' || !RESUME_SOURCES.includes(source)) {
    return done
  }

  const record = async () => {
    try {
      const payload = await getPayloadClient()
      await payload.create({
        collection: 'resume-downloads',
        data: { format, source },
      })
    } catch (err) {
      console.error('Recording a resume download failed:', err)
    }
  }
  try {
    after(record)
  } catch {
    // Outside a request (a test): just run it.
    await record()
  }
  return done
}
