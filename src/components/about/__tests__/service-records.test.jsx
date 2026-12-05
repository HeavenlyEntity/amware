import { describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'

import {
  EducationRecord,
  ExperienceRecord,
  PRIOR_EMPLOYERS,
  VenturesRecord,
} from '../service-records'

const rows = (label) => {
  const heading = screen.getByRole('heading', { name: label })
  return within(heading.parentElement).getAllByRole('listitem')
}

describe('service records', () => {
  it('keeps the hero proof strip to the outside employers', () => {
    expect(PRIOR_EMPLOYERS).toEqual(['NewGen', 'Charles Schwab', 'Honeywell'])
  })

  it('leads the experience list with the two current CTO roles', () => {
    render(<ExperienceRecord />)
    const items = rows('Experience')
    expect(items).toHaveLength(8)
    expect(items[0]).toHaveTextContent('EdenKode')
    expect(items[0]).toHaveTextContent('Chief Technology Officer')
    expect(items[0]).toHaveTextContent('Apr 2025 - present')
    expect(items[1]).toHaveTextContent('AMWARE Technologies LLC')
    expect(items[1]).toHaveTextContent('Founder & Fractional CTO')
    expect(items[1]).toHaveTextContent('Sep 2026 - present')
    expect(items[7]).toHaveTextContent('RL Canning (Honeywell)')
  })

  it('lists his own apps as ventures, with only the confirmed statuses', () => {
    render(<VenturesRecord />)
    const items = rows('Ventures')
    expect(items).toHaveLength(3)
    expect(items[0]).toHaveTextContent('Gearz')
    expect(items[0]).toHaveTextContent('Pre-launch')
    expect(items[1]).toHaveTextContent('Chamoji')
    expect(items[1]).toHaveTextContent('Live beta')
    expect(items[2]).toHaveTextContent('MiPi')
    expect(items[2]).not.toHaveTextContent(/20\d\d/)
  })

  it('lists education in order, with a monogram where no logo exists', () => {
    render(<EducationRecord />)
    const items = rows('Education')
    expect(items.map((item) => item.textContent)).toEqual([
      expect.stringContaining('Woolf University'),
      expect.stringContaining('Woz U'),
      expect.stringContaining('Glendale Community College'),
      expect.stringContaining('Anthropic'),
    ])
    expect(within(items[2]).getByText('GCC')).toBeInTheDocument()
  })
})
