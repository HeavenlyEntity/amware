import { ImageResponse } from 'next/og'

import { WORK, workBySlug } from '@/content/site/portfolio'
import { plain } from '@/components/work/chrome'

export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
export const alt = 'Project sheet from Alec Mingione’s portfolio'

export function generateStaticParams() {
  return WORK.map((w) => ({ slug: w.slug }))
}

/* The share image is the project's title strip at poster size: name,
   client, year and role, on the brand's void black with one teal rule. */
export default async function Image({ params }) {
  const { slug } = await params
  const w = workBySlug(slug)
  const title = w ? w.title : 'Selected work'
  const meta = w ? `${w.client} · ${plain(w.year)} · ${w.role}` : ''
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: '#09090B',
          color: '#F4F4F5',
          padding: 72,
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      >
        <div style={{ display: 'flex', fontSize: 28, color: '#A1A1AA' }}>
          Alec Mingione · Fractional CTO
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div
            style={{
              fontSize: 76,
              fontWeight: 600,
              letterSpacing: -2,
              lineHeight: 1.05,
            }}
          >
            {title}
          </div>
          <div
            style={{
              display: 'flex',
              marginTop: 28,
              fontSize: 30,
              color: '#A1A1AA',
            }}
          >
            {meta}
          </div>
          <div
            style={{
              display: 'flex',
              marginTop: 40,
              width: 160,
              height: 4,
              background: '#3CE8CE',
            }}
          />
        </div>
      </div>
    ),
    size
  )
}
