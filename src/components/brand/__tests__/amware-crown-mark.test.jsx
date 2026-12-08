import { describe, expect, it } from 'vitest'
import { render } from '@testing-library/react'

import { AmwareCrownMark } from '@/components/brand/amware-crown-mark'
import { CoursesHero } from '@/components/courses/courses-hero'
import {
  ChecklistCover,
  PlaybookCover,
} from '@/components/digital-products/doc-covers'

describe('AmwareCrownMark', () => {
  it('draws the AMWARE crown logo file, hidden from assistive tech', () => {
    const { container } = render(<AmwareCrownMark />)
    const mark = container.querySelector('.amw-crown-mark')

    expect(mark).not.toBeNull()
    expect(mark).toHaveAttribute('aria-hidden', 'true')
    expect(mark.style.getPropertyValue('--amw-crown-src')).toContain(
      'amware-crown-mark'
    )
  })

  it('takes its width from the caller and keeps a class the caller adds', () => {
    const { container } = render(
      <AmwareCrownMark width={28} className="cs-crown-mark" />
    )
    const mark = container.querySelector('.amw-crown-mark')

    expect(mark.style.width).toBe('28px')
    expect(mark).toHaveClass('cs-crown-mark')
  })
})

describe('guide covers', () => {
  it.each([
    ['playbook', <PlaybookCover key="p" />],
    ['checklist', <ChecklistCover key="c" />],
  ])('the %s cover brands itself with the logo, not a drawn icon', (_, ui) => {
    const { container } = render(ui)
    const brand = container.querySelector('.gd-cv-brand')

    expect(brand).toHaveTextContent('AMWARE')
    expect(brand.querySelector('.amw-crown-mark')).not.toBeNull()
    expect(brand.querySelector('svg')).toBeNull()
  })

  it.each([
    ['playbook', <PlaybookCover key="p" />],
    ['checklist', <ChecklistCover key="c" />],
  ])('the %s cover draws the logo 20px wide', (_, ui) => {
    const { container } = render(ui)

    expect(
      container.querySelector('.gd-cv-brand .amw-crown-mark').style.width
    ).toBe('20px')
  })
})

describe('courses hero covers', () => {
  it('draws the logo 20px wide on all three covers', () => {
    const { container } = render(<CoursesHero />)
    const marks = [...container.querySelectorAll('.cv-brand .amw-crown-mark')]

    expect(marks).toHaveLength(3)
    expect(marks.map((mark) => mark.style.width)).toEqual([
      '20px',
      '20px',
      '20px',
    ])
  })
})
