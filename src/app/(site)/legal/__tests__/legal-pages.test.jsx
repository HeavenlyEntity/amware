import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import LegalPage, { generateStaticParams } from '../[set]/[doc]/page'
import LegalIndexPage from '../page'

describe('legal pages', () => {
  it('builds exactly the ten set and document pairs', () => {
    expect(generateStaticParams()).toHaveLength(10)
  })

  it('gives WareKit alone a license page', () => {
    const licenses = generateStaticParams().filter(
      ({ doc }) => doc === 'license'
    )
    expect(licenses).toEqual([{ set: 'warekit', doc: 'license' }])
  })

  it.each(['warekit', 'products'])(
    'sends %s disputes to court, without arbitration',
    async (set) => {
      render(
        await LegalPage({ params: Promise.resolve({ set, doc: 'terms' }) })
      )
      expect(screen.getByRole('heading', { name: 'Disputes' })).toBeVisible()
      expect(screen.queryByText(/JAMS/)).not.toBeInTheDocument()
      expect(
        screen.getAllByText(/Maricopa County, Arizona/).length
      ).toBeGreaterThan(0)
    }
  )

  it('keeps arbitration in the services terms', async () => {
    render(
      await LegalPage({
        params: Promise.resolve({ set: 'services', doc: 'terms' }),
      })
    )
    expect(screen.getAllByText(/JAMS/).length).toBeGreaterThan(0)
  })

  it.each(generateStaticParams())(
    'renders $set/$doc with its tabs and visible TODO markers',
    async (params) => {
      render(await LegalPage({ params: Promise.resolve(params) }))

      expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument()
      const tabs = screen.getByRole('navigation', { name: /policies/ })
      const current = within(tabs).getByRole('link', { current: 'page' })
      expect(current).toHaveAttribute(
        'href',
        `/legal/${params.set}/${params.doc}`
      )
      expect(screen.getAllByText(/^TODO\(alec\):/).length).toBeGreaterThan(0)
    }
  )

  /* The three WareKit pages must state the same term, prices and limits as
     the renewals code and the kit LICENSE. One page drifting is the failure
     this guards against. */
  describe('WareKit terms on sale', () => {
    const pageText = async (doc) => {
      const { container } = render(
        await LegalPage({ params: Promise.resolve({ set: 'warekit', doc }) })
      )
      return container.textContent.replace(/\s+/g, ' ')
    }

    it.each(['terms', 'license'])(
      'states 12 months of updates and both renewal prices in the %s',
      async (doc) => {
        const text = await pageText(doc)
        expect(text).toMatch(/12 months/)
        expect(text).toContain('$199.00 for Pro')
        expect(text).toContain('$399.00 for Team')
        expect(text).toMatch(/updates and repository access end/)
      }
    )

    it.each(['terms', 'license', 'refund'])(
      'prices the Pro to Team upgrade at $500.00 in the %s and keeps the date',
      async (doc) => {
        const text = await pageText(doc)
        expect(text).toContain('$500.00, the difference between the two')
        expect(text).not.toMatch(/pay only the difference/)
        expect(text).toMatch(/does not change the date your updates run to/)
      }
    )

    it.each(['terms', 'license'])(
      'gives Pro 1 developer and 1 account, Team 5 and 3, in the %s',
      async (doc) => {
        const text = await pageText(doc)
        expect(text).toContain('1 developer')
        expect(text).toContain('5 developers')
        expect(text).toContain('1 NetSuite account')
        expect(text).toContain('3 NetSuite accounts')
        expect(text).toMatch(/client’s (NetSuite )?account counts/)
      }
    )

    it('shows the term and the renewal price in the license table', async () => {
      render(
        await LegalPage({
          params: Promise.resolve({ set: 'warekit', doc: 'license' }),
        })
      )
      const row = screen.getByRole('row', { name: /^Updates/ })
      expect(within(row).getByText('No end date')).toBeVisible()
      expect(
        within(row).getByText('12 months, then $199.00 a year')
      ).toBeVisible()
      expect(
        within(row).getByText('12 months, then $399.00 a year')
      ).toBeVisible()
    })

    it('says how an early and a late renewal count, and that nothing renews by itself', async () => {
      const text = await pageText('license')
      expect(text).toMatch(/on or before your end date/)
      expect(text).toMatch(/run from the day you pay/)
      expect(text).toMatch(/Nothing renews by itself/)
      expect(text).toMatch(/There is no grace period/)
      expect(text).toMatch(/from 60 days before your end date/)
    })

    it('says a refund ends the license and its repository access', async () => {
      expect(await pageText('terms')).toMatch(
        /refund that leaves no paid purchase on a license ends the license and the repository access/
      )
      const refund = await pageText('refund')
      expect(refund).toMatch(/ends it, and its key stops being valid/)
      expect(refund).toMatch(
        /repository access the refunded license created ends/
      )
    })

    /* Open in the kit LICENSE. The page must take neither side until Alec
       and his lawyer settle them, and must show the question. */
    it('leaves the three open license points open, each with a TODO', async () => {
      const text = await pageText('license')
      expect(text).not.toMatch(/is not counted again/)
      expect(text).toMatch(
        /TODO\(alec\): say whether a sandbox or Release Preview account counts/
      )
      expect(text).toMatch(/TODO\(alec\): state what support each edition/)
      expect(text).toMatch(
        /TODO\(alec\): decide what happens to products already deployed/
      )
    })

    it('does not promise or refuse a refund of a renewal', async () => {
      expect(await pageText('refund')).toMatch(
        /TODO\(alec\): say whether a renewal can be refunded/
      )
    })
  })

  it('links every document from the index', () => {
    render(<LegalIndexPage />)
    for (const { set, doc } of generateStaticParams()) {
      const hrefs = screen
        .getAllByRole('link')
        .map((link) => link.getAttribute('href'))
      expect(hrefs).toContain(`/legal/${set}/${doc}`)
    }
  })
})
