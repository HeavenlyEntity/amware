import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'

/* SeatManager imports addSeat, which imports these through the `@/` alias. */
vi.mock('@/lib/getPayloadClient', () => ({ getPayloadClient: vi.fn() }))
vi.mock('@/lib/commerce/githubInvite', () => ({ inviteToRepo: vi.fn() }))

/* The upgrade action is stubbed so the button's states can be driven without
   Creem or the CMS. Its own behaviour is tested in licenseUpgrade.test.js. */
const startUpgrade = vi.fn()
vi.mock('@/lib/commerce/licenseUpgrade', () => ({
  startUpgrade: (...args) => startUpgrade(...args),
}))

/* The renewal action is stubbed the same way, so the Renew button renders
   without Creem. Its own behaviour is tested in licenseRenew.test.js. */
const startRenewal = vi.fn()
vi.mock('@/lib/commerce/licenseRenew', () => ({
  startRenewal: (...args) => startRenewal(...args),
}))

/* The router is recorded so the page's own re-check URL can be read back. */
let replace
vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace, push: vi.fn(), prefetch: vi.fn() }),
  usePathname: () => '/access/seats/signed-tok',
  useSearchParams: () => new URLSearchParams(),
}))

import { LicensePanel } from '../LicensePanel'
import { MAX_ATTEMPTS } from '@/lib/commerce/pendingRefresh'

beforeEach(() => {
  replace = vi.fn()
  startUpgrade.mockReset()
  startUpgrade.mockResolvedValue({ error: null })
})

const KEY = 'WAREKIT-ABCD-EFGH-IJKL-1234'

const pro = {
  token: 'signed-tok',
  license: {
    id: 9,
    tier: 'pro',
    seatMembers: [{ githubUsername: 'owner' }],
    accounts: [{ accountId: '7654321', status: 'active' }],
  },
  product: {
    name: 'WareKit Next NetSuite (Pro)',
    githubRepo: 'amwaredotdev/x',
  },
  limits: { seats: 1, accounts: 1 },
  keyValue: KEY,
  action: { kind: 'upgrade-team', urgent: true },
  // Team $999 less Pro $499, and what Team's row says it allows.
  upgrade: { cost: 500, seats: 5, accounts: 3 },
}

const MOVE = 'Move to Team · $500.00'
const CONFIRMING = "Confirming your upgrade. You don't need to pay again."

const panel = (over = {}) => render(<LicensePanel {...pro} {...over} />)

/* The usage card is two labelled groups, "Developers" and "NetSuite accounts",
   each a label, a count ("1 / 1") and a meter. */
const usageOf = (name) => screen.getByRole('group', { name })
/* The count alone, exactly: the paragraph beside the group's label. Matching
   "1 / 5" anywhere in the group would also pass for "1 / 54", because the
   limit runs straight into the "4 developers left" line that follows it. */
const usageCount = (name) => usageOf(name).querySelector('h2 + p')?.textContent
const cleanupAll = () => (document.body.innerHTML = '')

/* The updates panel: its label ("Updates until" or "Updates ended on") and the
   date set as the figure under it. Returns the date's <time>, and throws when
   the label or the date is missing. */
const updatesDate = (label, date) => {
  const region = screen.getByRole('region', { name: 'Updates' })
  // One heading says the whole thing, so it reads whole when jumped to.
  within(region).getByRole('heading', { name: `${label} ${date}` })
  return within(region).getByText(date, { selector: 'time' })
}

describe('LicensePanel', () => {
  it('leads with kit and tier, then usage, then one action', () => {
    panel()
    const heading = screen.getByRole('heading', {
      level: 1,
      name: 'WareKit Next NetSuite (Pro)',
    })
    const usage = usageOf('Developers')
    const upgrade = screen.getByRole('button', { name: MOVE })
    const add = screen.getByRole('button', { name: /add to the license/i })

    const before = (a, b) =>
      Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING)
    expect(screen.getByText('Pro license')).toBeInTheDocument()
    expect(before(heading, usage)).toBe(true)
    // Between the usage card and the add form, and after the account usage.
    expect(before(usage, upgrade)).toBe(true)
    expect(before(usageOf('NetSuite accounts'), upgrade)).toBe(true)
    expect(before(upgrade, add)).toBe(true)
  })

  it('shows 1 / 1 developers and 1 / 1 NetSuite accounts', () => {
    panel()
    expect(usageCount('Developers')).toBe('1 / 1')
    expect(usageCount('NetSuite accounts')).toBe('1 / 1')
    expect(screen.getByText('7654321')).toBeInTheDocument()
  })

  it('says "Add your first developer" with no seats', () => {
    panel({ license: { ...pro.license, seatMembers: [] } })
    expect(screen.getByText('Add your first developer')).toBeInTheDocument()
    expect(usageCount('Developers')).toBe('0 / 1')
    // Nobody is claimed on the buyer's behalf.
    expect(screen.queryByText(/already assigned/i)).toBeNull()
  })

  it('says accounts show up after the first ns:deploy', () => {
    panel({ license: { ...pro.license, accounts: [] } })
    expect(
      screen.getByText((_, el) =>
        el?.tagName === 'P'
          ? el.textContent === 'Shows up after your first pnpm ns:deploy.'
          : false
      )
    ).toBeInTheDocument()
    expect(usageCount('NetSuite accounts')).toBe('0 / 1')
  })

  it('does not track NetSuite accounts on Lite', () => {
    panel({
      license: { ...pro.license, tier: 'lite' },
      limits: { seats: 1, accounts: null },
    })
    expect(screen.queryByText(/NetSuite accounts/)).toBeNull()
    // Lite is free and issues no key.
    expect(screen.queryByText(/license key/i)).toBeNull()
  })

  it('masks the key until Reveal, and Copy copies the env line', async () => {
    const writeText = vi.fn().mockResolvedValue()
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    })
    panel()

    expect(screen.queryByText(KEY)).toBeNull()
    expect(screen.getByText('••••1234')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Reveal' }))
    expect(screen.getByText(KEY)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Hide' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Copy' }))
    expect(writeText).toHaveBeenCalledWith(`WAREKIT_LICENSE_KEY=${KEY}`)
    expect(await screen.findByText(/^Copied\./)).toBeInTheDocument()
    expect(screen.getByText(/^Copied\./)).toHaveAttribute('role', 'status')
  })

  it('says so when the browser refuses to copy', async () => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: vi.fn().mockRejectedValue(new Error('denied')) },
      configurable: true,
    })
    panel()
    fireEvent.click(screen.getByRole('button', { name: 'Copy' }))
    await screen.findByText(/would not copy/i)
    expect(
      screen
        .getAllByRole('status')
        .some((el) => /would not copy/i.test(el.textContent))
    ).toBe(true)
  })

  it('tells an older license with no key to get in touch', () => {
    panel({ keyValue: null })
    expect(screen.getByText(/get in touch for your key/i)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Reveal' })).toBeNull()
    expect(screen.getByRole('link', { name: /contact me/i })).toHaveAttribute(
      'href',
      '/contact'
    )
  })

  it('says the license was refunded when tier is null', () => {
    panel({
      license: { ...pro.license, tier: null },
      product: null,
      limits: { seats: 1, accounts: null },
    })
    expect(screen.getByText(/this license was refunded/i)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /get in touch/i })).toHaveAttribute(
      'href',
      '/contact'
    )
    // Nothing to manage on a refunded license.
    expect(
      screen.queryByRole('button', { name: /add to the license/i })
    ).toBeNull()
    expect(screen.queryByText(/license key/i)).toBeNull()
  })

  it('marks an over-limit account', () => {
    panel({
      license: {
        ...pro.license,
        accounts: [
          { accountId: '7654321', status: 'active' },
          { accountId: '1111111', status: 'over_limit' },
        ],
      },
    })
    const row = screen.getByText('1111111').closest('li')
    expect(within(row).getByText('Over your limit')).toBeInTheDocument()
    const ok = screen.getByText('7654321').closest('li')
    expect(within(ok).queryByText('Over your limit')).toBeNull()
    // The over-limit account is listed, but does not use the allowance.
    expect(usageCount('NetSuite accounts')).toBe('1 / 1')
  })

  it('uses "license" and "developers" and never "licence"', () => {
    const { container } = panel()
    expect(container.textContent).not.toMatch(/licence/i)
    expect(container.textContent).not.toMatch(/GitHub accounts/i)
  })
})

describe('LicensePanel upgrade', () => {
  it('shows Move to Team with the live price difference', () => {
    // Team $999, Pro $499.
    panel({ upgrade: { cost: 999 - 499, seats: 5, accounts: 3 } })
    expect(screen.getByRole('button', { name: MOVE })).toBeInTheDocument()
    // Computed from the data: another price gives another number.
    panel({ upgrade: { cost: 250.5, seats: 5, accounts: 3 } })
    expect(
      screen.getByRole('button', { name: 'Move to Team · $250.50' })
    ).toBeInTheDocument()
  })

  it('makes the button teal only when urgent', () => {
    panel({ action: { kind: 'upgrade-team', urgent: true } })
    expect(screen.getByRole('button', { name: MOVE })).toHaveClass('amw-cta')
    cleanupAll()

    panel({ action: { kind: 'upgrade-team', urgent: false } })
    const quiet = screen.getByRole('button', { name: MOVE })
    expect(quiet).not.toHaveClass('amw-cta')
    // Quieter, not hidden, and still a full-size target.
    expect(quiet).toHaveClass('min-h-11')
  })

  it('says the code, repo and key stay the same, with limits from the data', () => {
    panel()
    expect(
      screen.getByText(
        'Your code, repo and key stay the same. You get 5 developers and 3 NetSuite accounts.'
      )
    ).toBeInTheDocument()
    cleanupAll()

    panel({ upgrade: { cost: 500, seats: 8, accounts: 1 } })
    expect(
      screen.getByText(
        'Your code, repo and key stay the same. You get 8 developers and 1 NetSuite account.'
      )
    ).toBeInTheDocument()
  })

  it('posts the signed link and the target, and nothing else', () => {
    const { container } = panel()
    const form = screen.getByRole('button', { name: MOVE }).closest('form')
    expect([...new FormData(form).entries()]).toEqual([
      ['token', 'signed-tok'],
      ['target', 'team'],
    ])
    expect(container.querySelector('input[name="price"]')).toBeNull()
  })

  it('labels the button while opening checkout, and shows an error in place', async () => {
    let resolve
    startUpgrade.mockReturnValue(new Promise((r) => (resolve = r)))
    panel()
    fireEvent.submit(screen.getByRole('button', { name: MOVE }).closest('form'))

    const pending = await screen.findByRole('button', {
      name: 'Opening checkout',
    })
    expect(pending).toBeDisabled()

    await act(async () => {
      resolve({
        error: {
          message: 'Nothing was charged. Try again or get in touch.',
        },
      })
    })
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Nothing was charged. Try again or get in touch.'
    )
    // The button is back, so it can be tried again.
    expect(screen.getByRole('button', { name: MOVE })).toBeEnabled()
  })

  it('offers nothing to upgrade on Team, Lite or Enterprise', () => {
    for (const tier of ['team', 'lite', 'enterprise']) {
      panel({
        license: { ...pro.license, tier },
        action: { kind: null, urgent: false },
        upgrade: null,
      })
      expect(screen.queryByRole('button', { name: /move to/i })).toBeNull()
      cleanupAll()
    }
  })

  it('shows no button when there is no price to name', () => {
    panel({ upgrade: null })
    expect(screen.queryByRole('button', { name: /move to team/i })).toBeNull()
    // The page still works: developers can be added.
    expect(
      screen.getByRole('button', { name: /add to the license/i })
    ).toBeInTheDocument()
  })

  it('does not offer the move to Team for a quote or a Team limit', () => {
    for (const kind of ['enterprise-quote', 'enterprise-contact']) {
      panel({ action: { kind, urgent: true } })
      expect(screen.queryByRole('button', { name: /move to/i })).toBeNull()
      cleanupAll()
    }
  })

  describe('returning from Creem', () => {
    it('shows no upgrade button while confirming', () => {
      panel({ upgraded: 'team', attempt: 0 })
      expect(screen.getByText(CONFIRMING)).toBeInTheDocument()
      expect(screen.getByText(CONFIRMING)).toHaveAttribute('role', 'status')
      expect(screen.queryByRole('button', { name: /move to/i })).toBeNull()
      expect(screen.queryByRole('button', { name: /opening/i })).toBeNull()
    })

    it('checks again with the upgrade kept and the attempt moved on', () => {
      vi.useFakeTimers()
      try {
        panel({ upgraded: 'team', attempt: 2 })
        act(() => {
          vi.advanceTimersByTime(5000)
        })
        expect(replace).toHaveBeenCalledTimes(1)
        const url = new URL(replace.mock.calls[0][0], 'https://amware.dev')
        expect(url.pathname).toBe('/access/seats/signed-tok')
        expect([...url.searchParams]).toEqual([
          ['upgraded', 'team'],
          ['attempt', '3'],
        ])
      } finally {
        vi.useRealTimers()
      }
    })

    it('confirms the upgrade once the tier changes', async () => {
      panel({
        license: { ...pro.license, tier: 'team' },
        upgraded: 'team',
        action: { kind: null, urgent: false },
        upgrade: null,
        limits: { seats: 5, accounts: 3 },
      })
      expect(screen.getByText("You're on Team.")).toHaveAttribute(
        'role',
        'status'
      )
      expect(screen.queryByText(CONFIRMING)).toBeNull()
      expect(screen.queryByRole('button', { name: /move to/i })).toBeNull()
      await waitFor(() =>
        expect(document.activeElement).toBe(
          screen.getByPlaceholderText('your-github-username')
        )
      )
    })

    it('moves focus to the add-developer field when the refresh brings the tier', async () => {
      // The page is refreshed in place: the same panel gets new props, so
      // focus cannot depend on the first render.
      const teamed = {
        ...pro,
        license: { ...pro.license, tier: 'team' },
        action: { kind: null, urgent: false },
        upgrade: null,
        limits: { seats: 5, accounts: 3 },
        upgraded: 'team',
      }
      const { rerender } = render(
        <LicensePanel {...pro} upgraded="team" attempt={1} />
      )
      const field = screen.getByPlaceholderText('your-github-username')
      expect(document.activeElement).not.toBe(field)

      rerender(<LicensePanel {...teamed} />)
      await waitFor(() => expect(document.activeElement).toBe(field))
      expect(screen.getByText("You're on Team.")).toBeInTheDocument()
    })

    it('does not steal focus on an ordinary visit', () => {
      panel({ license: { ...pro.license, tier: 'team' } })
      expect(document.activeElement).toBe(document.body)
    })

    it('gives a refresh link and contact when the checks run out', () => {
      vi.useFakeTimers()
      try {
        panel({ upgraded: 'team', attempt: MAX_ATTEMPTS })
        expect(screen.getByText(CONFIRMING)).toBeInTheDocument()
        expect(screen.queryByRole('button', { name: /move to/i })).toBeNull()
        expect(
          screen.getByRole('link', { name: 'Refresh the page' })
        ).toHaveAttribute('href', '/access/seats/signed-tok?upgraded=team')
        expect(
          screen.getByRole('link', { name: 'get in touch' })
        ).toHaveAttribute('href', '/contact')
        // The automatic re-check has stopped.
        act(() => {
          vi.advanceTimersByTime(60000)
        })
        expect(replace).not.toHaveBeenCalled()
      } finally {
        vi.useRealTimers()
      }
    })

    it('keeps the automatic re-check while checks remain', () => {
      panel({ upgraded: 'team', attempt: MAX_ATTEMPTS - 1 })
      expect(
        screen.getByText(/checks again automatically/i)
      ).toBeInTheDocument()
      expect(
        screen.queryByRole('link', { name: 'Refresh the page' })
      ).toBeNull()
    })

    it('ignores an upgraded value that is not an upgrade target', () => {
      for (const upgraded of ['gold', '', 'pro', '__proto__', undefined]) {
        panel({ upgraded })
        expect(screen.queryByText(CONFIRMING)).toBeNull()
        expect(screen.queryByText(/you're on/i)).toBeNull()
        expect(screen.getByRole('button', { name: MOVE })).toBeInTheDocument()
        cleanupAll()
      }
    })

    it('does not unlock or confirm anything for a license that has not moved', () => {
      // upgraded=team on a Pro license only says the page is waiting.
      panel({ upgraded: 'team' })
      expect(screen.queryByText("You're on Team.")).toBeNull()
      expect(screen.getByText('Pro license')).toBeInTheDocument()
    })

    it('says "You\'re on" only for the tier the license holds', () => {
      // A Team license opened with upgraded=enterprise is still confirming.
      panel({
        license: { ...pro.license, tier: 'team' },
        upgraded: 'enterprise',
        action: { kind: null, urgent: false },
        upgrade: null,
      })
      expect(screen.getByText(CONFIRMING)).toBeInTheDocument()
      expect(screen.queryByText(/you're on/i)).toBeNull()
      cleanupAll()

      // A license already past the tier named shows the normal page.
      panel({
        license: { ...pro.license, tier: 'enterprise' },
        upgraded: 'team',
        action: { kind: null, urgent: false },
        upgrade: null,
      })
      expect(screen.queryByText(/you're on/i)).toBeNull()
      expect(screen.queryByText(CONFIRMING)).toBeNull()
    })

    it('is confirming, not refunded, for a new license waiting on its first payment', () => {
      panel({
        license: { ...pro.license, tier: null },
        product: null,
        limits: { seats: 1, accounts: null },
        upgraded: 'enterprise',
      })
      expect(screen.getByText(CONFIRMING)).toBeInTheDocument()
      expect(screen.queryByText(/was refunded/i)).toBeNull()
    })

    it('still says refunded for a null tier with nothing pending', () => {
      panel({
        license: { ...pro.license, tier: null },
        product: null,
        limits: { seats: 1, accounts: null },
        upgraded: 'bogus',
      })
      expect(screen.getByText(/this license was refunded/i)).toBeInTheDocument()
    })
  })
})

describe('LicensePanel refunds below Pro', () => {
  const lite = {
    license: { ...pro.license, tier: 'lite', accounts: [] },
    product: { name: 'WareKit Next NetSuite (Lite)' },
    limits: { seats: 1, accounts: null },
    action: { kind: null, urgent: false },
    upgrade: null,
  }

  it('says refunded on a Lite license whose purchase was refunded', () => {
    panel({ ...lite, refunded: true })
    expect(screen.getByText(/this license was refunded/i)).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: /add to the license/i })
    ).toBeNull()
  })

  it('shows a Lite license as usual otherwise', () => {
    panel(lite)
    expect(screen.queryByText(/was refunded/i)).toBeNull()
  })

  it('does not call a paid license refunded because one row was', () => {
    panel({ refunded: true })
    expect(screen.queryByText(/was refunded/i)).toBeNull()
    expect(screen.getByRole('button', { name: MOVE })).toBeInTheDocument()
  })
})

describe('LicensePanel kit name', () => {
  const heading = () => screen.getByRole('heading', { level: 1 })
  const enterprise = {
    license: { ...pro.license, tier: 'enterprise', stack: 'next-netsuite' },
    product: null,
    action: { kind: null, urgent: false },
    upgrade: null,
    limits: { seats: 12, accounts: 4 },
  }

  it('names the kit on an Enterprise page, which has no product', () => {
    panel(enterprise)
    expect(heading()).toHaveTextContent('WareKit Next NetSuite')
  })

  it('names the kit on a quote and a refund too', () => {
    panel({
      ...enterprise,
      license: { ...enterprise.license, tier: null, stack: 'react-netsuite' },
      action: { kind: 'enterprise-quote', urgent: false },
    })
    expect(heading()).toHaveTextContent('WareKit React NetSuite')
    cleanupAll()
    panel({
      ...enterprise,
      license: { ...enterprise.license, tier: null },
    })
    expect(heading()).toHaveTextContent('WareKit Next NetSuite')
  })

  it('keeps the product name where there is one', () => {
    panel()
    expect(heading()).toHaveTextContent('WareKit Next NetSuite (Pro)')
  })
})

describe('LicensePanel funnel events', () => {
  let track

  beforeEach(() => {
    track = vi.fn()
    window.whop = { track }
  })
  afterEach(() => {
    delete window.whop
  })

  const press = (name) =>
    fireEvent.submit(screen.getByRole('button', { name }).closest('form'))

  it('fires begin_checkout for Team with the price the button names', () => {
    panel({
      upgrade: {
        ...pro.upgrade,
        slug: 'warekit-next-netsuite-team',
        name: 'WareKit Next NetSuite (Team)',
      },
    })
    press(MOVE)
    expect(track).toHaveBeenCalledTimes(1)
    expect(track).toHaveBeenCalledWith('begin_checkout', {
      value: 500,
      currency: 'USD',
      content_type: 'product',
      content_id: 'warekit-next-netsuite-team',
      content_name: 'WareKit Next NetSuite (Team)',
    })
  })

  it('fires begin_checkout for a quote, with no value to give', () => {
    panel({
      license: { ...pro.license, stack: 'next-netsuite' },
      product: null,
      action: { kind: 'enterprise-quote', urgent: false },
      upgrade: null,
    })
    press('Complete your Enterprise upgrade')
    expect(track).toHaveBeenCalledWith('begin_checkout', {
      currency: 'USD',
      content_type: 'product',
      content_id: 'next-netsuite-enterprise',
      content_name: 'WareKit Next NetSuite (Enterprise)',
    })
  })

  const done = {
    license: { ...pro.license, tier: 'team' },
    limits: { seats: 5, accounts: 3 },
    upgraded: 'team',
    sale: {
      eventId: 'req_upgrade',
      value: 500,
      currency: 'USD',
      contentName: 'WareKit Next NetSuite (Team)',
    },
  }

  it('reports the sale once, on the done phase only', () => {
    const { rerender } = render(<LicensePanel {...pro} {...done} />)
    rerender(<LicensePanel {...pro} {...done} attempt={1} />)

    expect(track).toHaveBeenCalledTimes(1)
    expect(track).toHaveBeenCalledWith('purchase', {
      value: 500,
      currency: 'USD',
      event_id: 'req_upgrade',
      content_name: 'WareKit Next NetSuite (Team)',
    })
  })

  it('reports nothing while confirming, or with no sale to report', () => {
    panel({ upgraded: 'team', sale: done.sale })
    cleanupAll()
    panel({ ...done, sale: null })
    expect(track).not.toHaveBeenCalled()
  })

  it('does not break the page where the pixel is not loaded', () => {
    delete window.whop
    panel(done)
    expect(screen.getByText("You're on Team.")).toBeInTheDocument()
    expect(() => panel()).not.toThrow()
  })
})

describe('LicensePanel Enterprise', () => {
  const COMPLETE = 'Complete your Enterprise upgrade'
  const quoted = {
    action: { kind: 'enterprise-quote', urgent: false },
    upgrade: null,
  }
  const teal = () =>
    [...document.querySelectorAll('.amw-cta')].map((el) => el.textContent)

  it('shows Complete your Enterprise upgrade when a quote exists', () => {
    panel({
      ...quoted,
      license: { ...pro.license, seatOverride: 12, accountOverride: 4 },
    })
    expect(screen.getByRole('button', { name: COMPLETE })).toBeInTheDocument()
    // The numbers are the license's own, not copy.
    expect(
      screen.getByText(
        'Your quote covers 12 developers and 4 NetSuite accounts.'
      )
    ).toBeInTheDocument()
    // The Team move is not offered beside it.
    expect(screen.queryByRole('button', { name: /move to/i })).toBeNull()
  })

  it('posts the signed link and Enterprise as the target, and nothing else', () => {
    panel(quoted)
    const form = screen.getByRole('button', { name: COMPLETE }).closest('form')
    expect([...new FormData(form).entries()]).toEqual([
      ['token', 'signed-tok'],
      ['target', 'enterprise'],
    ])
  })

  it('offers the quote on a license with no tier yet, and never calls it refunded', () => {
    panel({
      ...quoted,
      license: {
        ...pro.license,
        tier: null,
        seatMembers: [],
        accounts: [],
        seatOverride: 12,
        accountOverride: 4,
      },
      product: null,
      limits: { seats: 12, accounts: null },
    })
    expect(screen.getByRole('button', { name: COMPLETE })).toBeInTheDocument()
    expect(screen.queryByText(/was refunded/i)).toBeNull()
    expect(
      screen.getByText(
        'Your quote covers 12 developers and 4 NetSuite accounts.'
      )
    ).toBeInTheDocument()
    // Nothing to manage until it is paid for.
    expect(
      screen.queryByRole('button', { name: /add to the license/i })
    ).toBeNull()
    expect(screen.queryByText(/license key/i)).toBeNull()
  })

  it('still says refunded for a license with no tier and no quote', () => {
    panel({
      license: { ...pro.license, tier: null },
      product: null,
      limits: { seats: 1, accounts: null },
      action: { kind: null, urgent: false },
    })
    expect(screen.getByText(/this license was refunded/i)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: COMPLETE })).toBeNull()
  })

  it('names the terms only when the license has both numbers', () => {
    panel({ ...quoted, license: { ...pro.license, seatOverride: 12 } })
    expect(screen.getByRole('button', { name: COMPLETE })).toBeInTheDocument()
    expect(screen.queryByText(/your quote covers/i)).toBeNull()
  })

  it('makes the Enterprise action the page’s one teal button', () => {
    panel(quoted)
    expect(teal()).toEqual([COMPLETE])
    expect(
      screen.getByRole('button', { name: /add to the license/i })
    ).not.toHaveClass('amw-cta')
  })

  it('keeps the add-developer button quiet when the upgrade is teal', () => {
    panel({ action: { kind: 'upgrade-team', urgent: true } })
    expect(teal()).toEqual([MOVE])
    expect(
      screen.getByRole('button', { name: /add to the license/i })
    ).toBeEnabled()
  })

  it('links a full Team license to a prefilled contact form', () => {
    panel({
      license: { ...pro.license, tier: 'team', stack: 'next-netsuite' },
      action: { kind: 'enterprise-contact', urgent: true },
      upgrade: null,
      limits: { seats: 5, accounts: 3 },
    })
    const link = screen.getByRole('link', {
      name: 'Talk to me about Enterprise',
    })
    expect(link).toHaveAttribute(
      'href',
      '/contact/enterprise?kit=next-netsuite&tier=team'
    )
    // It is the page's one teal action, and not a payment button.
    expect(link).toHaveClass('amw-cta')
    expect(teal()).toEqual(['Talk to me about Enterprise'])
    expect(screen.queryByRole('button', { name: COMPLETE })).toBeNull()
  })

  it('leaves Enterprise contact off a license that is not Team', () => {
    for (const tier of ['pro', 'enterprise']) {
      panel({
        license: { ...pro.license, tier, stack: 'next-netsuite' },
        action: { kind: 'enterprise-contact', urgent: true },
        upgrade: null,
      })
      expect(screen.queryByRole('link', { name: /talk to me/i })).toBeNull()
      cleanupAll()
    }
  })

  it('offers nothing to a license that is already Enterprise, even if told to', () => {
    panel({
      license: { ...pro.license, tier: 'enterprise' },
      action: { kind: 'enterprise-quote', urgent: false },
      upgrade: null,
      limits: { seats: 12, accounts: 4 },
    })
    expect(screen.queryByRole('button', { name: COMPLETE })).toBeNull()
  })

  describe('a Standard license', () => {
    const standard = {
      license: { ...pro.license, stack: 'standard', accounts: [] },
      product: { name: 'WareKit Standard (Pro)', githubRepo: 'amwaredotdev/s' },
      limits: { seats: 1, accounts: null },
      upgrade: { cost: 300, seats: 5, accounts: null },
    }

    it('shows a Standard license its developers and nothing about NetSuite', () => {
      const { container } = panel(standard)
      expect(container.textContent).not.toMatch(
        /netsuite|NS_ACCOUNT_ID|license key/i
      )
      expect(usageCount('Developers')).toBe('1 / 1')
      // The usage card is the developers' meter alone: no accounts row.
      expect(
        screen.queryByRole('group', { name: 'NetSuite accounts' })
      ).toBeNull()
    })

    it('offers a Standard Pro license Team in developers only', () => {
      const { container } = panel(standard)
      expect(container.textContent).toContain('You get 5 developers.')
      expect(container.textContent).not.toMatch(/key/i)
    })
  })

  it('shows no key section for a paid license with no stack and no accounts', () => {
    const { container } = panel({
      license: { ...pro.license, accounts: [] },
      product: { name: 'WareKit Standard (Pro)' },
      limits: { seats: 1, accounts: null },
      upgrade: null,
      action: { kind: null, urgent: false },
    })
    expect(container.textContent).not.toMatch(
      /netsuite|NS_ACCOUNT_ID|license key/i
    )
  })

  it('shows no key section when the stack comes from the product and has no accounts', () => {
    const { container } = panel({
      license: { ...pro.license, accounts: [] },
      product: { name: 'WareKit Standard (Pro)', stack: 'standard' },
      limits: { seats: 1, accounts: null },
      upgrade: null,
      action: { kind: null, urgent: false },
    })
    expect(container.textContent).not.toMatch(
      /netsuite|NS_ACCOUNT_ID|license key/i
    )
  })

  describe('the update term', () => {
    // No upgrade on offer unless a test asks for one, so a price on the page
    // can only be the renewal's.
    const renderPanel = (over = {}) =>
      panel({ action: null, upgrade: null, ...over })
    const open = {
      until: '2027-12-10T15:00:00.000Z',
      ended: false,
      selfRenew: true,
      renewOpen: true,
      renewOpensOn: '2027-10-11T15:00:00.000Z',
      nextUntil: '2028-12-10T15:00:00.000Z',
      price: 199,
      canRenew: true,
    }

    it('states the end date, the renewal price and what renewing does, in that order, before the developers', () => {
      const { container } = renderPanel({ term: open })
      const text = container.textContent
      const order = [
        '// updates',
        'Updates until',
        '10 December 2027',
        'Renewing costs $199.00 and adds 12 months, to 10 December 2028.',
        // The usage card's eyebrow, not the intro, which also says "developers".
        '// usage',
      ]
      const at = order.map((s) => text.indexOf(s))
      expect(at.every((i) => i >= 0)).toBe(true)
      expect(at).toEqual([...at].sort((a, b) => a - b))
      expect(
        screen.getByRole('button', { name: 'Renew · $199.00' })
      ).toBeInTheDocument()
    })

    it('offers Renew only from 60 days before', () => {
      renderPanel({ term: { ...open, renewOpen: false, canRenew: false } })
      expect(screen.queryByRole('button', { name: /Renew/ })).toBeNull()
      expect(screen.getByText('renew from 11 October 2027')).toBeInTheDocument()
      expect(screen.queryByText('renewal is open')).toBeNull()
    })

    it('sets the end date as the figure of its own panel, with the machine date', () => {
      renderPanel({ term: open })
      const region = screen.getByRole('region', { name: 'Updates' })
      expect(within(region).getByText('// updates')).toBeInTheDocument()
      const time = updatesDate('Updates until', '10 December 2027')
      expect(time).toHaveAttribute('datetime', open.until)
      // The label's icon is decoration; the words carry the meaning.
      const heading = within(region).getByRole('heading', {
        name: 'Updates until 10 December 2027',
      })
      expect(heading.querySelector('svg')).toHaveAttribute(
        'aria-hidden',
        'true'
      )
    })

    it('says how long is left beside when Renew opens', () => {
      renderPanel({
        term: {
          ...open,
          renewOpen: false,
          canRenew: false,
          left: '6 months left',
        },
      })
      const region = screen.getByRole('region', { name: 'Updates' })
      expect(within(region).getByText('6 months left')).toBeInTheDocument()
      expect(
        within(region).getByText('renew from 11 October 2027')
      ).toBeInTheDocument()
    })

    it('says renewal is open once Renew can be pressed', () => {
      renderPanel({ term: { ...open, left: '21 days left' } })
      const region = screen.getByRole('region', { name: 'Updates' })
      expect(within(region).getByText('21 days left')).toBeInTheDocument()
      expect(within(region).getByText('renewal is open')).toBeInTheDocument()
      expect(screen.queryByText(/renew from/)).toBeNull()
    })

    it('does not call renewal open when there is nothing to press', () => {
      // No price, and a price with no renewal product to charge it on.
      for (const over of [{ price: null }, {}]) {
        renderPanel({ term: { ...open, ...over, canRenew: false } })
        expect(screen.queryByText('renewal is open')).toBeNull()
        expect(screen.queryByText(/renew from/)).toBeNull()
        expect(screen.getByText('Get in touch to renew.')).toBeInTheDocument()
        cleanup()
      }
    })

    it('does not say to renew on an ended license with nothing to press', () => {
      for (const term of [
        { ...open, ended: true, canRenew: false },
        { ...open, ended: true, selfRenew: false, canRenew: false },
      ]) {
        renderPanel({ term })
        updatesDate('Updates ended on', '10 December 2027')
        expect(screen.queryByText('renew to get updates back')).toBeNull()
        expect(screen.getByText('Get in touch to renew.')).toBeInTheDocument()
        cleanup()
      }
    })

    it('leaves no empty hint row when there is nothing to hint', () => {
      // No time left passed in, and no renewal to name: Enterprise.
      renderPanel({
        license: { tier: 'enterprise' },
        term: { ...open, selfRenew: false, renewOpen: false, canRenew: false },
      })
      const time = updatesDate('Updates until', '10 December 2027')
      // The heading is followed straight by the rule above the sentences.
      expect(time.closest('h2').nextElementSibling).toHaveClass('border-dashed')
    })

    it('marks an ended date and says what renewing gives back, with no time left', () => {
      // A count that came along anyway is not shown: nothing is left.
      renderPanel({ term: { ...open, ended: true, left: '3 days left' } })
      const time = updatesDate('Updates ended on', '10 December 2027')
      expect(time.parentElement).toHaveClass('text-red-700')
      expect(screen.getByText('renew to get updates back')).toBeInTheDocument()
      // Inside the panel only: the usage card has its own "developers left".
      const region = screen.getByRole('region', { name: 'Updates' })
      expect(within(region).queryByText(/ left$/)).toBeNull()
      expect(screen.queryByText('renewal is open')).toBeNull()
    })

    it('keeps a running date in the heading colour', () => {
      renderPanel({ term: open })
      const time = updatesDate('Updates until', '10 December 2027')
      expect(time.parentElement).toHaveClass('text-zinc-900')
      expect(time.parentElement).not.toHaveClass('text-red-700')
    })

    it('says updates ended, keeps the key, offers Renew and hides Move to Team and the add form', () => {
      renderPanel({
        term: { ...open, ended: true },
        action: { kind: 'upgrade-team', urgent: false },
        upgrade: { cost: 500, seats: 5, accounts: 3 },
      })
      expect(
        updatesDate('Updates ended on', '10 December 2027')
      ).toBeInTheDocument()
      expect(
        screen.getByRole('button', { name: 'Renew · $199.00' })
      ).toHaveClass('amw-cta')
      expect(screen.queryByRole('button', { name: /Move to Team/ })).toBeNull()
      expect(
        screen.queryByRole('button', { name: 'Add to the license' })
      ).toBeNull()
      expect(
        screen.getByText('Updates have ended. Renew to add developers.')
      ).toBeInTheDocument()
      // Removing stays possible, and the key stays.
      expect(
        screen.getByRole('button', { name: 'Remove @owner' })
      ).toBeInTheDocument()
      expect(screen.getByText('••••1234')).toBeInTheDocument()
    })

    it('keeps the add form while updates are running', () => {
      renderPanel({ term: open })
      expect(
        screen.getByRole('button', { name: 'Add to the license' })
      ).toBeInTheDocument()
    })

    it('shows no Renew and no invented price when the kit row has none', () => {
      renderPanel({ term: { ...open, price: null, canRenew: false } })
      expect(screen.queryByRole('button', { name: /Renew/ })).toBeNull()
      expect(screen.getByText('Get in touch to renew.')).toBeInTheDocument()
      expect(document.body.textContent).not.toMatch(/\$\d/)
    })

    it('confirms a renewal until the date has moved, then says it is done', () => {
      renderPanel({ term: open, renewed: open.until })
      expect(
        screen.getByText(
          "Confirming your renewal. You don't need to pay again."
        )
      ).toBeInTheDocument()
      expect(screen.queryByRole('button', { name: /Renew/ })).toBeNull()
      cleanup()
      // A renewed license is 12 months from its end, so not in the window.
      renderPanel({
        term: {
          ...open,
          until: '2028-12-10T15:00:00.000Z',
          renewOpen: false,
          canRenew: false,
        },
        renewed: open.until,
      })
      expect(
        screen.getByText('Renewed. Updates now run until 10 December 2028.')
      ).toBeInTheDocument()
    })

    it('keeps the renewal parameter when it re-checks', () => {
      renderPanel({ term: open, renewed: open.until })
      expect(
        screen.getByText(/checks again automatically/i)
      ).toBeInTheDocument()
    })

    it('offers the license page without ?renewed= once the renewal checks run out', () => {
      renderPanel({
        term: open,
        renewed: open.until,
        attempt: MAX_ATTEMPTS,
      })
      const way = screen.getByRole('link', { name: 'open your license page' })
      expect(way).toHaveAttribute('href', '/access/seats/signed-tok')
      expect(way.getAttribute('href')).not.toContain('renewed=')
      expect(
        screen.getByText(/If you did not finish paying,/)
      ).toBeInTheDocument()
      // The slow-webhook way is still there, with the parameter kept.
      expect(
        screen.getByRole('link', { name: 'Refresh the page' })
      ).toHaveAttribute(
        'href',
        `/access/seats/signed-tok?renewed=${encodeURIComponent(open.until)}`
      )
      expect(screen.queryByRole('button', { name: /Renew/ })).toBeNull()
    })

    it('offers no way out while the renewal checks remain', () => {
      renderPanel({ term: open, renewed: open.until, attempt: 0 })
      expect(
        screen.queryByRole('link', { name: 'open your license page' })
      ).toBeNull()
    })

    it('offers no license-page link on an upgrade whose checks ran out', () => {
      panel({ upgraded: 'team', attempt: MAX_ATTEMPTS })
      expect(
        screen.getByRole('link', { name: 'Refresh the page' })
      ).toHaveAttribute('href', '/access/seats/signed-tok?upgraded=team')
      expect(
        screen.queryByRole('link', { name: 'open your license page' })
      ).toBeNull()
      expect(screen.queryByText(/did not finish paying/)).toBeNull()
    })

    it('never says Renewed on an ended license, whatever ?renewed= holds', () => {
      renderPanel({
        term: { ...open, ended: true },
        renewed: '2026-12-10T15:00:00.000Z',
      })
      expect(
        updatesDate('Updates ended on', '10 December 2027')
      ).toBeInTheDocument()
      expect(
        screen.getByRole('button', { name: 'Renew · $199.00' })
      ).toBeInTheDocument()
      expect(screen.queryByText(/Renewed\./)).toBeNull()
    })

    it('never says Renewed inside the renew window, whatever ?renewed= holds', () => {
      renderPanel({ term: open, renewed: '2026-12-10T15:00:00.000Z' })
      expect(
        updatesDate('Updates until', '10 December 2027')
      ).toBeInTheDocument()
      expect(
        screen.getByRole('button', { name: 'Renew · $199.00' })
      ).toBeInTheDocument()
      expect(screen.queryByText(/Renewed\./)).toBeNull()
    })

    it('says Renewed for a genuine renewal, far from the next end', () => {
      renderPanel({
        term: {
          ...open,
          until: '2028-12-10T15:00:00.000Z',
          renewOpen: false,
          canRenew: false,
        },
        renewed: open.until,
      })
      expect(
        screen.getByText('Renewed. Updates now run until 10 December 2028.')
      ).toBeInTheDocument()
    })

    it('says only that it ended, to get in touch, and the closing line, with no price or renewal product', () => {
      for (const over of [
        { price: null, canRenew: false },
        { canRenew: false },
      ]) {
        renderPanel({ term: { ...open, ended: true, ...over } })
        expect(
          updatesDate('Updates ended on', '10 December 2027')
        ).toBeInTheDocument()
        expect(screen.getByText('Get in touch to renew.')).toBeInTheDocument()
        expect(
          screen.getByText(
            'Your code and your license key keep working either way.'
          )
        ).toBeInTheDocument()
        expect(document.body.textContent).not.toMatch(/Renewing/)
        expect(document.body.textContent).not.toMatch(/\$\d/)
        expect(screen.queryByRole('button', { name: /Renew/ })).toBeNull()
        cleanup()
      }
    })

    it('shows the UTC date for an end instant near midnight', () => {
      renderPanel({ term: { ...open, until: '2027-12-10T23:30:00.000Z' } })
      expect(
        updatesDate('Updates until', '10 December 2027')
      ).toBeInTheDocument()
    })

    it('treats a zero price as no price', () => {
      renderPanel({ term: { ...open, price: 0, canRenew: true } })
      expect(screen.queryByRole('button', { name: /Renew/ })).toBeNull()
      expect(screen.getByText('Get in touch to renew.')).toBeInTheDocument()
      expect(document.body.textContent).not.toMatch(/\$\d/)
    })

    it('shows nothing about a term for Lite', () => {
      renderPanel({ license: { tier: 'lite' }, term: null })
      expect(screen.queryByText(/Updates until/)).toBeNull()
      expect(screen.queryByRole('region', { name: 'Updates' })).toBeNull()
    })

    it('asks an Enterprise owner to get in touch to renew', () => {
      renderPanel({
        license: { tier: 'enterprise' },
        term: {
          ...open,
          selfRenew: false,
          renewOpen: false,
          canRenew: false,
          price: null,
        },
      })
      expect(screen.getByText('Get in touch to renew.')).toBeInTheDocument()
      expect(screen.queryByRole('button', { name: /Renew/ })).toBeNull()
      // Renewal is by hand there, so the panel names no opening date.
      updatesDate('Updates until', '10 December 2027')
      expect(screen.queryByText(/renew from/)).toBeNull()
      expect(screen.queryByText('renewal is open')).toBeNull()
    })
  })
})
