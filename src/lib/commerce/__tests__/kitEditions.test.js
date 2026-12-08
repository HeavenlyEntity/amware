import { describe, expect, it } from 'vitest'

import {
  compareTable,
  editionLead,
  editionStates,
  editionView,
  enterpriseHref,
  kitLimits,
  recommendEdition,
  setupCopy,
} from '../kitEditions'
import {
  EDITIONS,
  NOT_ON_SALE_LEAD,
  QUESTIONS,
} from '../../../content/site/warekit'

const pro = {
  slug: 'warekit-next-netsuite-pro',
  stack: 'next-netsuite',
  tier: 'pro',
  type: 'boilerplate',
  price: 499,
  seats: 1,
  status: 'published',
  creemProductId: 'prod_1',
}
const team = {
  ...pro,
  slug: 'renamed-team',
  tier: 'team',
  price: 999,
  seats: 5,
  netsuiteAccounts: 3,
}
const IDS = [
  'react-lite',
  'react-pro',
  'react-team',
  'next-lite',
  'next-pro',
  'next-team',
]
const view = (id, states) =>
  editionView(
    [...EDITIONS.inside, ...EDITIONS.connected].find((e) => e.id === id),
    states
  )

describe('editionStates', () => {
  it('is ready when published with a Creem product', () => {
    expect(editionStates([pro])['next-pro'].state).toBe('ready')
  })

  it('is planned when the row is a draft', () => {
    expect(editionStates([{ ...pro, status: 'draft' }])['next-pro'].state).toBe(
      'planned'
    )
  })

  it('is planned without a Creem product', () => {
    expect(
      editionStates([{ ...pro, creemProductId: null }])['next-pro'].state
    ).toBe('planned')
  })

  it('is planned for a kit with only a Whop plan', () => {
    expect(
      editionStates([{ ...pro, creemProductId: null, whopPlanId: 'plan_1' }])[
        'next-pro'
      ].state
    ).toBe('planned')
  })

  it('is planned for a kit with only a sandbox product, in production', () => {
    expect(
      editionStates([
        { ...pro, creemProductId: null, creemSandboxProductId: 'prod_test' },
      ])['next-pro'].state
    ).toBe('planned')
  })

  it('is free when a published kit costs nothing', () => {
    const lite = { ...pro, tier: 'lite', price: 0, creemProductId: null }
    expect(editionStates([lite])['next-lite'].state).toBe('free')
  })

  it('is planned when a free kit is a draft', () => {
    const lite = { ...pro, tier: 'lite', price: 0, status: 'draft' }
    expect(editionStates([lite])['next-lite'].state).toBe('planned')
  })

  it('covers all six editions when there are no rows', () => {
    const states = editionStates([])
    expect(states['react-team'].state).toBe('planned')
    expect(Object.keys(states).sort()).toEqual([...IDS].sort())
    expect(states['react-team'].seats).toBe(5)
    expect(states['next-lite'].seats).toBe(1)
    expect(states['react-pro'].slug).toBe('warekit-react-netsuite-pro')
  })

  it('reads price, seats, accounts and slug from a row on sale', () => {
    expect(editionStates([team])['next-team']).toEqual({
      state: 'ready',
      price: 999,
      seats: 5,
      netsuiteAccounts: 3,
      renewalPrice: null,
      slug: 'renamed-team',
    })
  })

  it('reads a missing account count as 1', () => {
    const states = editionStates([{ ...team, netsuiteAccounts: null }])
    expect(states['next-team'].netsuiteAccounts).toBe(1)
    expect(editionStates([pro])['next-pro'].netsuiteAccounts).toBe(1)
  })

  it('tracks no accounts for Lite, whatever its row says', () => {
    const lite = { ...pro, tier: 'lite', price: 0, netsuiteAccounts: 1 }
    expect(editionStates([lite])['next-lite'].netsuiteAccounts).toBeNull()
    expect(editionStates([])['next-lite'].netsuiteAccounts).toBeNull()
  })

  // Review Focus 2: only the reduced shape leaves the server.
  it('keeps only the reduced shape', () => {
    expect(
      Object.keys(
        editionStates([{ ...pro, githubRepo: 'a/b' }])['next-pro']
      ).sort()
    ).toEqual([
      'netsuiteAccounts',
      'price',
      'renewalPrice',
      'seats',
      'slug',
      'state',
    ])
  })

  it('carries nothing from a draft row', () => {
    const draft = { ...pro, status: 'draft', price: 1234, slug: 'secret-draft' }
    expect(editionStates([draft])['next-pro']).toEqual({
      state: 'planned',
      price: null,
      seats: 1,
      netsuiteAccounts: 1,
      renewalPrice: null,
      slug: 'warekit-next-netsuite-pro',
    })
  })

  it('does not let a planned row hide one on sale with the same cell', () => {
    const draft = { ...pro, slug: 'old', status: 'draft' }
    expect(editionStates([pro, draft])['next-pro'].state).toBe('ready')
  })

  it('ignores a row outside the grid', () => {
    const states = editionStates([
      { ...pro, stack: null },
      { ...pro, tier: 'x' },
    ])
    expect(states['next-pro'].state).toBe('planned')
    expect(Object.keys(states)).toHaveLength(6)
  })
})

describe('editionView', () => {
  it('shows a planned edition as not on sale', () => {
    expect(view('next-pro', {})).toMatchObject({
      state: 'planned',
      badge: 'Not on sale yet',
      price: 'Planned',
      priceSub: '1 developer · 1 NetSuite account',
      cta: 'Get notified',
      tone: 'quiet',
      rec: false,
      href: null,
    })
  })

  it('shows a ready edition with its Payload price and page', () => {
    const states = editionStates([pro])
    expect(view('next-pro', states)).toMatchObject({
      badge: 'Available',
      price: '$499.00',
      priceSub: 'One-time · 1 developer · 1 NetSuite account',
      cta: 'Buy Pro',
      tone: 'solid',
      rec: true,
      href: '/products/warekit-next-netsuite-pro',
    })
  })

  it('shows a free edition as claimable', () => {
    const states = editionStates([
      {
        ...pro,
        tier: 'lite',
        price: 0,
        creemProductId: null,
        slug: 'next-lite',
      },
    ])
    expect(view('next-lite', states)).toMatchObject({
      badge: 'Free to claim',
      price: 'Free',
      priceSub: '1 developer',
      cta: 'Get Lite',
      href: '/products/next-lite',
    })
  })

  it('prices Team with developers and accounts', () => {
    expect(view('next-team', editionStates([team])).priceSub).toBe(
      'One-time · 5 developers · 3 NetSuite accounts'
    )
  })

  it('uses singular words for Pro', () => {
    expect(view('next-pro', editionStates([pro])).priceSub).toBe(
      'One-time · 1 developer · 1 NetSuite account'
    )
  })

  it('follows the data when Team changes', () => {
    const bigger = { ...team, seats: 8, netsuiteAccounts: 4 }
    expect(view('next-team', editionStates([bigger])).priceSub).toBe(
      'One-time · 8 developers · 4 NetSuite accounts'
    )
  })

  it('shows planned limits from the defaults, also on a failed read', () => {
    expect(view('next-team', {}).priceSub).toBe(
      '5 developers · 3 NetSuite accounts'
    )
    expect(view('react-pro', undefined).priceSub).toBe(
      '1 developer · 1 NetSuite account'
    )
  })

  it('never says a Lite edition has a NetSuite account', () => {
    const row = { ...pro, tier: 'lite', price: 0, netsuiteAccounts: 1 }
    const states = editionStates([row])
    for (const id of ['next-lite', 'react-lite']) {
      expect(view(id, states).priceSub).not.toMatch(/NetSuite/)
      expect(view(id, {}).priceSub).toBe('1 developer')
    }
    expect(view('next-lite', states).priceSub).toBe('1 developer')
  })

  it('marks which editions are paid, and their tier', () => {
    const states = editionStates([pro, { ...team, slug: 'next-team' }])
    expect(view('next-pro', states)).toMatchObject({ paid: true, tier: 'pro' })
    expect(view('next-team', states)).toMatchObject({
      paid: true,
      tier: 'team',
    })
    expect(view('react-lite', states)).toMatchObject({
      paid: false,
      tier: 'lite',
    })
    expect(view('react-team', states).paid).toBe(false)
  })

  it('only points at React Lite while it can be reached', () => {
    const lite = {
      ...pro,
      slug: 'react-lite',
      stack: 'react-netsuite',
      tier: 'lite',
      price: 0,
    }
    expect(view('react-pro', {}).copy).toBe(
      'Planned extensions on top of Lite.'
    )
    expect(view('react-pro', editionStates([lite])).copy).toBe(
      'Planned extensions on top of Lite. Start with React Lite while development continues.'
    )
  })
})

describe('editionView on sale', () => {
  const react = (tier, price) => ({
    ...pro,
    slug: `react-${tier}`,
    stack: 'react-netsuite',
    tier,
    price,
  })
  const onSale = editionStates([react('pro', 499), react('team', 999)])
  const words = ({ head, copy, listLabel, items }) =>
    [head, copy, listLabel, ...items].join(' ')

  it.each(['react-pro', 'react-team'])(
    'drops the planned wording from %s once it is ready',
    (id) => {
      expect(view(id, onSale).state).toBe('ready')
      expect(words(view(id, onSale))).not.toMatch(/planned|in development/i)
    }
  )

  it('keeps the planned wording while they are planned', () => {
    expect(view('react-pro', {}).head).toBe(
      'A commercial SuiteApp foundation, in development.'
    )
    expect(view('react-pro', {}).listLabel).toBe('Planned modules')
    expect(view('react-team', {}).items[0]).toBe('The same planned Pro code')
  })

  it('stops pointing at React Lite once React Pro is on sale', () => {
    const states = editionStates([
      react('pro', 499),
      { ...react('lite', 0), creemProductId: null },
    ])
    expect(view('react-pro', states).copy).not.toContain(
      'Start with React Lite'
    )
  })

  it('leaves the editions the board wrote for sale alone', () => {
    const { head, copy, listLabel, items } = EDITIONS.connected[1]
    expect(view('next-pro', editionStates([pro]))).toMatchObject({
      head,
      copy,
      listLabel,
      items,
    })
  })
})

describe('setupCopy', () => {
  const first = (sale) => setupCopy(sale).steps[0].copy

  it('keeps the board wording with both on sale', () => {
    const sale = { free: true, paid: true }
    expect(setupCopy(sale).kicker).toBe('04 · After you check out')
    expect(first(sale)).toBe(
      'Claim a Lite edition or check out, then confirm the GitHub account that gets the invite.'
    )
  })

  it('only mentions claiming when only Lite is on sale', () => {
    const sale = { free: true, paid: false }
    expect(setupCopy(sale).kicker).toBe('04 · After you claim Lite')
    expect(first(sale)).toBe(
      'Claim a Lite edition, then confirm the GitHub account that gets the invite.'
    )
  })

  it('only mentions checkout when only paid editions are on sale', () => {
    const sale = { free: false, paid: true }
    expect(setupCopy(sale).kicker).toBe('04 · After you check out')
    expect(first(sale)).toBe(
      'Check out, then confirm the GitHub account that gets the invite.'
    )
  })

  it('claims neither with nothing on sale', () => {
    const sale = { free: false, paid: false }
    expect(setupCopy(sale).kicker).toBe('04 · After you buy')
    expect(first(sale)).toBe(
      'When an edition ships, confirm the GitHub account that gets the invite.'
    )
  })

  it('tells the buyer to add the key to .env, beside the account id', () => {
    const { steps } = setupCopy({ free: true, paid: true })
    const configure = steps.find((s) => s.title === 'Configure your account')
    expect(configure.copy).toContain('WAREKIT_LICENSE_KEY')
    expect(configure.copy).toContain('.env')
    expect(configure.copy).toContain('NS_ACCOUNT_ID')
  })

  it('keeps the other three steps', () => {
    const { steps } = setupCopy({ free: false, paid: false })
    expect(steps.map((step) => step.title)).toEqual([
      'Get GitHub access',
      'Run the local example',
      'Configure your account',
      'Validate in your sandbox',
    ])
  })
})

describe('editionLead', () => {
  const liteReact = {
    ...pro,
    stack: 'react-netsuite',
    tier: 'lite',
    price: 0,
  }
  const liteNext = { ...pro, tier: 'lite', price: 0 }

  it('says so when a family has nothing on sale', () => {
    expect(editionLead('inside', {})).toBe(NOT_ON_SALE_LEAD)
    expect(editionLead('connected', {})).toBe(NOT_ON_SALE_LEAD)
    expect(NOT_ON_SALE_LEAD).toBe(
      'These editions are not on sale yet. Leave your email and you will hear when they are.'
    )
  })

  it('keeps the board wording when it is true', () => {
    expect(editionLead('inside', editionStates([liteReact]))).toBe(
      'React Lite is free and available today. Pro and Team are planned, so they have no checkout yet.'
    )
    expect(editionLead('connected', editionStates([liteNext]))).toBe(
      'Start free with Lite. Pro adds the modules a product needs; Team licenses the same code for five developers.'
    )
  })

  it('does not promise a free Lite that is not on sale', () => {
    expect(editionLead('connected', editionStates([pro]))).toBe(
      'Pro adds the modules a product needs; Team licenses the same code for five developers.'
    )
  })

  it('leaves the inside lead out when its claims no longer hold', () => {
    const reactPro = { ...pro, stack: 'react-netsuite' }
    expect(editionLead('inside', editionStates([reactPro]))).toBeNull()
  })

  it('has a fixed lead for the build path', () => {
    expect(editionLead('built', {})).toBe(
      'For business owners who want the outcome, not the framework.'
    )
  })
})

describe('compareTable', () => {
  const row = (table, label) => table.rows.find((r) => r.label === label)

  it('marks everything planned on a failed read', () => {
    const inside = compareTable('inside', {})
    expect(row(inside, 'Price').cells.map((c) => c.value)).toEqual([
      'Planned',
      'Planned',
      'Planned',
    ])
    expect(row(inside, 'Status').cells.map((c) => c.value)).toEqual([
      'Not on sale yet',
      'Not on sale yet',
      'Not on sale yet',
    ])
    const connected = compareTable('connected', {})
    expect(row(connected, 'Price').cells.map((c) => c.value)).toEqual([
      'Planned',
      'Planned',
      'Planned',
    ])
  })

  it('prices what is on sale', () => {
    const states = editionStates([
      pro,
      { ...pro, tier: 'lite', price: 0, creemProductId: null },
    ])
    expect(
      row(compareTable('connected', states), 'Price').cells.map((c) => c.value)
    ).toEqual(['Free', '$499.00 one-time', 'Planned'])
  })

  it('labels the compare rows Developers and NetSuite accounts', () => {
    for (const family of ['inside', 'connected']) {
      const labels = compareTable(family, {}).rows.map((r) => r.label)
      expect(labels).toContain('Developers')
      expect(labels).toContain('NetSuite accounts')
      expect(labels).not.toContain('Code seats')
    }
  })

  it('fills the limits from the data, the same in both families', () => {
    const states = editionStates([
      pro,
      team,
      { ...pro, tier: 'lite', price: 0, creemProductId: null },
    ])
    const table = compareTable('connected', states)
    expect(row(table, 'Developers').cells.map((c) => c.value)).toEqual([
      '1',
      '1',
      '5',
    ])
    expect(row(table, 'NetSuite accounts').cells.map((c) => c.value)).toEqual([
      'Not tracked',
      '1',
      '3',
    ])
    expect(
      row(compareTable('inside', {}), 'NetSuite accounts').cells.map(
        (c) => c.value
      )
    ).toEqual(['Not tracked', '1', '3'])
  })

  it('says sandboxes do not count under the accounts row', () => {
    for (const family of ['inside', 'connected']) {
      const accounts = row(compareTable(family, {}), 'NetSuite accounts')
      expect(accounts.note).toBe(
        "Yours or a client's. Sandboxes and Release Preview don't count."
      )
    }
    expect(
      row(compareTable('connected', {}), 'Developers').note
    ).toBeUndefined()
  })

  it('tells buyers they can pay the difference later, once Team can be bought', () => {
    const both = compareTable('connected', editionStates([pro, team]))
    expect(both.notes).toContain(
      'Start with Pro. Move to Team later and pay only the difference.'
    )
    const proOnly = compareTable('connected', editionStates([pro]))
    expect(proOnly.notes.join(' ')).not.toMatch(/pay only the difference/)
  })

  it('tells buyers the app never checks a license', () => {
    const sale = compareTable('connected', editionStates([pro]))
    expect(sale.notes).toContain(
      'Your app never checks a license. Nothing stops working if you go over a limit.'
    )
    expect(compareTable('connected', {}).notes).toEqual([])
  })

  it('offers Enterprise as a line with no price', () => {
    const { enterprise } = compareTable('connected', editionStates([pro]))
    expect(enterprise).toEqual({
      lead: 'More than five developers or three accounts?',
      cta: 'Talk to me about Enterprise',
      href: '/contact/enterprise?kit=next-netsuite&tier=team',
    })
    expect(compareTable('inside', {}).enterprise.href).toBe(
      '/contact/enterprise?kit=react-netsuite&tier=team'
    )
    expect(JSON.stringify(enterprise)).not.toMatch(/\$/)
  })

  it('keeps the recommended column only while that edition is on sale', () => {
    expect(compareTable('connected', {}).rec).toBeNull()
    const table = compareTable('connected', editionStates([pro]))
    expect(table.rec).toBe(1)
    expect(table.head).toEqual(['Lite', 'Pro', 'Team'])
    expect(row(table, 'Sessions').cells[1]).toEqual({
      value: 'Cookie, or stored in NetSuite',
      hi: true,
    })
    expect(row(table, 'Role mapping').cells[1]).toEqual({
      value: 'Included',
      hi: true,
    })
    expect(row(table, 'Runs').cells[1].hi).toBe(false)
  })
})

describe('enterpriseHref', () => {
  it('names the kit and tier, and drops a tier without a kit', () => {
    expect(enterpriseHref('next-netsuite', 'pro')).toBe(
      '/contact/enterprise?kit=next-netsuite&tier=pro'
    )
    expect(enterpriseHref(undefined, 'team')).toBe('/contact/enterprise')
  })
})

describe('kitLimits', () => {
  it('reads a missing count as 1 and gives Lite no accounts', () => {
    expect(kitLimits({ tier: 'pro' })).toEqual({
      seats: 1,
      netsuiteAccounts: 1,
    })
    expect(kitLimits({ tier: 'team', seats: 5, netsuiteAccounts: 3 })).toEqual({
      seats: 5,
      netsuiteAccounts: 3,
    })
    expect(kitLimits({ tier: 'lite', seats: 1, netsuiteAccounts: 1 })).toEqual({
      seats: 1,
      netsuiteAccounts: null,
    })
  })
})

describe('recommendEdition', () => {
  describe('more than five developers', () => {
    it('ends at Enterprise with the kit and tier filled in', () => {
      const rec = recommendEdition(
        { where: 'connected', who: 'dev', modules: 'yes', seats: 'more' },
        {}
      )
      expect(rec).toMatchObject({
        name: 'Enterprise',
        cta: 'Talk to me about Enterprise',
        action: {
          type: 'link',
          href: '/contact/enterprise?kit=next-netsuite&tier=team',
        },
      })
      expect(
        recommendEdition({ where: 'inside', seats: 'more' }, {}).action.href
      ).toBe('/contact/enterprise?kit=react-netsuite&tier=team')
    })

    it('still opens the form before the app is placed', () => {
      expect(recommendEdition({ seats: 'more' }, {}).action.href).toBe(
        '/contact/enterprise'
      )
    })

    it('leaves a build request on the services path', () => {
      expect(
        recommendEdition({ who: 'build', seats: 'more' }, {}).action.href
      ).toBe('/services')
    })
  })

  const free = editionStates([
    { ...pro, tier: 'lite', price: 0, slug: 'next-lite' },
    {
      ...pro,
      stack: 'react-netsuite',
      tier: 'lite',
      price: 0,
      slug: 'react-lite',
    },
  ])
  const onSale = editionStates([
    pro,
    { ...pro, tier: 'team', price: 999, slug: 'next-team' },
  ])

  it('asks for answers first', () => {
    expect(recommendEdition({}, {})).toEqual({
      kicker: 'Your recommendation',
      name: 'Answer to see a pick',
      why: 'Your answers update this as you go. Nothing is saved or sent.',
      cta: 'See all editions',
      action: { type: 'editions' },
    })
  })

  it('sends someone without a developer to a strategy call', () => {
    expect(recommendEdition({ who: 'build', where: 'inside' }, free)).toEqual({
      kicker: 'Recommended',
      name: 'Have it built',
      why: 'Without a developer, a kit is the wrong first step. A strategy call scopes the build with you.',
      cta: 'Book a strategy call',
      action: { type: 'link', href: '/services' },
    })
  })

  describe('inside NetSuite', () => {
    it('gets React Lite when it is free', () => {
      expect(recommendEdition({ where: 'inside' }, free)).toEqual({
        kicker: 'Recommended',
        name: 'React / Lite',
        why: 'Your app runs inside the account, and React Lite is free to evaluate today.',
        cta: 'Get Lite',
        action: { type: 'link', href: '/products/react-lite' },
      })
    })

    it('explains five seats while Team is planned', () => {
      expect(
        recommendEdition({ where: 'inside', seats: 'five' }, free).why
      ).toBe(
        'React Lite is the available foundation inside NetSuite. The five-developer React Team edition is still planned.'
      )
    })

    it('answers Get notified while React Lite is planned', () => {
      const rec = recommendEdition({ where: 'inside' }, {})
      expect(rec).toMatchObject({
        name: 'React / Lite',
        cta: 'Get notified',
        action: { type: 'notify', id: 'react-lite' },
      })
      expect(rec.why).toBe(
        'Your app runs inside the account. This edition is not on sale yet. Leave your email and you will hear when it is.'
      )
    })

    it('does not call a planned Lite available at five seats', () => {
      const rec = recommendEdition({ where: 'inside', seats: 'five' }, {})
      expect(rec.cta).toBe('Get notified')
      expect(rec.why).not.toMatch(/available/i)
      expect(rec.why).toContain(
        'The five-developer React Team edition is still planned.'
      )
    })

    it('does not call React Team planned once it is on sale', () => {
      const states = {
        ...free,
        'react-team': { state: 'ready', price: 999, seats: 5, slug: 'rt' },
      }
      expect(
        recommendEdition({ where: 'inside', seats: 'five' }, states).why
      ).not.toContain('still planned')
    })
  })

  describe('React modules once a paid edition is on sale', () => {
    const reactOn = {
      ...free,
      'react-pro': { state: 'ready', price: 499, seats: 1, slug: 'rp' },
      'react-team': { state: 'ready', price: 999, seats: 5, slug: 'rt' },
    }

    it("keeps today's pick while the paid editions are planned", () => {
      const base = recommendEdition({ where: 'inside' }, free)
      for (const modules of ['no', 'yes']) {
        expect(recommendEdition({ where: 'inside', modules }, free)).toEqual(
          base
        )
      }
    })

    it('applies the modules rule once they are on sale', () => {
      expect(
        recommendEdition({ where: 'inside', modules: 'no' }, reactOn)
      ).toMatchObject({ name: 'React / Lite', action: { type: 'link' } })
      expect(
        recommendEdition({ where: 'inside', modules: 'yes' }, reactOn)
      ).toMatchObject({ name: 'React / Pro', cta: 'Buy Pro' })
      expect(
        recommendEdition(
          { where: 'inside', modules: 'yes', seats: 'five' },
          reactOn
        )
      ).toMatchObject({ name: 'React / Team', cta: 'Buy Team' })
    })

    it('handles Pro on sale with Team still planned', () => {
      const states = {
        ...free,
        'react-pro': { state: 'ready', price: 499, seats: 1, slug: 'rp' },
      }
      expect(
        recommendEdition({ where: 'inside', modules: 'yes' }, states)
      ).toMatchObject({ name: 'React / Pro', cta: 'Buy Pro' })
      expect(
        recommendEdition(
          { where: 'inside', modules: 'yes', seats: 'five' },
          states
        )
      ).toMatchObject({
        name: 'React / Team',
        cta: 'Get notified',
        action: { type: 'notify', id: 'react-team' },
      })
    })

    it('handles Team on sale with Pro still planned', () => {
      const states = {
        ...free,
        'react-team': { state: 'ready', price: 999, seats: 5, slug: 'rt' },
      }
      expect(
        recommendEdition({ where: 'inside', modules: 'yes' }, states)
      ).toMatchObject({
        name: 'React / Pro',
        cta: 'Get notified',
        action: { type: 'notify', id: 'react-pro' },
      })
      expect(
        recommendEdition(
          { where: 'inside', modules: 'yes', seats: 'five' },
          states
        )
      ).toMatchObject({ name: 'React / Team', cta: 'Buy Team' })
    })

    it('asks for the modules answer once they are on sale', () => {
      expect(recommendEdition({ where: 'inside' }, reactOn)).toMatchObject({
        kicker: 'So far',
        name: 'A React edition',
        action: { type: 'family', family: 'inside' },
      })
    })
  })

  describe('connected to NetSuite', () => {
    it('narrows once the modules answer is known', () => {
      expect(recommendEdition({ where: 'connected' }, onSale)).toEqual({
        kicker: 'So far',
        name: 'A Next.js edition',
        why: 'Tell me whether you need the Pro modules and I will narrow it to one edition.',
        cta: 'See Next editions',
        action: { type: 'family', family: 'connected' },
      })
    })

    it('recommends Lite when the modules are not needed', () => {
      expect(
        recommendEdition(
          { where: 'connected', who: 'dev', modules: 'no', seats: 'one' },
          free
        )
      ).toEqual({
        kicker: 'Recommended',
        name: 'Next / Lite',
        why: 'Lite is the whole architecture, and it is free. Move to Pro when you want the modules built for you.',
        cta: 'Get Lite',
        action: { type: 'link', href: '/products/next-lite' },
      })
    })

    it('answers Get notified while Next Lite is planned', () => {
      const rec = recommendEdition({ where: 'connected', modules: 'no' }, {})
      expect(rec).toMatchObject({
        name: 'Next / Lite',
        cta: 'Get notified',
        action: { type: 'notify', id: 'next-lite' },
      })
      expect(rec.why).not.toContain('it is free')
    })

    it('recommends Pro when the modules are needed', () => {
      expect(
        recommendEdition({ where: 'connected', modules: 'yes' }, onSale)
      ).toMatchObject({
        kicker: 'Recommended',
        name: 'Next / Pro',
        cta: 'Buy Pro',
        action: { type: 'link', href: '/products/warekit-next-netsuite-pro' },
      })
    })

    it('recommends Team for five developers', () => {
      expect(
        recommendEdition(
          { where: 'connected', modules: 'yes', seats: 'five' },
          onSale
        )
      ).toEqual({
        kicker: 'Recommended',
        name: 'Next / Team',
        why: 'The Pro codebase, licensed for up to five developers.',
        cta: 'Buy Team',
        action: { type: 'link', href: '/products/next-team' },
      })
    })

    it('answers Get notified while Pro and Team are planned', () => {
      const answers = { where: 'connected', modules: 'yes' }
      expect(recommendEdition(answers, {})).toMatchObject({
        name: 'Next / Pro',
        cta: 'Get notified',
        action: { type: 'notify', id: 'next-pro' },
      })
      expect(recommendEdition({ ...answers, seats: 'five' }, {})).toMatchObject(
        {
          name: 'Next / Team',
          cta: 'Get notified',
          action: { type: 'notify', id: 'next-team' },
        }
      )
    })
  })
})

describe('a Standard kit row', () => {
  it('gives a Standard row no NetSuite accounts, whatever the row says', () => {
    expect(
      kitLimits({
        stack: 'standard',
        tier: 'team',
        seats: 5,
        netsuiteAccounts: 3,
      })
    ).toEqual({ seats: 5, netsuiteAccounts: null })
  })

  it('keeps Standard rows out of the NetSuite editions', () => {
    expect(
      editionStates([
        {
          stack: 'standard',
          tier: 'pro',
          status: 'published',
          type: 'boilerplate',
          price: 149,
          creemProductId: 'prod_x',
          slug: 'warekit-standard-pro',
        },
      ])
    ).toEqual(editionStates([]))
  })
})

describe('the copy describes the kits by their modules', () => {
  it('mentions Postgres nowhere in the edition copy', () => {
    expect(JSON.stringify(EDITIONS)).not.toMatch(/postgres/i)
  })

  it('asks the modules question for both families', () => {
    expect(QUESTIONS.find((q) => q.k === 'sessions')).toBeUndefined()
    expect(QUESTIONS.find((q) => q.k === 'modules')).toEqual({
      k: 'modules',
      label: 'Do you need licensing, roles and a data layer built in?',
      opts: [
        ['no', 'Not yet'],
        ['yes', 'Yes'],
      ],
    })
  })

  it('lists the Pro modules in the Next compare table, not session reads', () => {
    const labels = compareTable('connected', {}).rows.map((r) => r.label)
    expect(labels).not.toContain('Session reads')
    for (const label of [
      'Licensing and seats',
      'Role mapping',
      'Typed data layer',
      'Schema generator',
      'Observability',
    ]) {
      expect(labels).toContain(label)
    }
    expect(labels.indexOf('Observability')).toBeLessThan(
      labels.indexOf('Developers')
    )
  })

  it('adds the React-only module rows', () => {
    const labels = compareTable('inside', {}).rows.map((r) => r.label)
    for (const label of ['Admin center', 'Email', 'Release pipeline']) {
      expect(labels).toContain(label)
    }
    expect(
      compareTable('connected', {}).rows.map((r) => r.label)
    ).not.toContain('Admin center')
  })

  it('sells Next Pro on its modules', () => {
    const [, pro] = EDITIONS.connected
    expect(pro.head).toBe(
      'The modules a NetSuite product needs, already built.'
    )
    expect(pro.recLabel).toBe('Pro modules included')
  })
})

describe('the update term', () => {
  const row = (table, label) => table.rows.find((r) => r.label === label)
  it('shows 12 months and the renewal price for a paid edition on sale', () => {
    const states = editionStates([
      { ...pro, renewalPrice: 199 },
      { ...team, renewalPrice: 399 },
    ])
    expect(
      row(compareTable('connected', states), 'Updates').cells.map(
        (c) => c.value
      )
    ).toEqual([
      'No end date',
      '12 months, then $199.00 a year',
      '12 months, then $399.00 a year',
    ])
    expect(editionView(EDITIONS.connected[1], states).term).toBe(
      'Updates: 12 months, then $199.00 a year'
    )
  })
  it('names no price for a planned edition or a row without one', () => {
    expect(
      row(compareTable('inside', {}), 'Updates').cells.map((c) => c.value)
    ).toEqual(['No end date', '12 months', '12 months'])
    expect(editionView(EDITIONS.connected[1], editionStates([pro])).term).toBe(
      'Updates: 12 months'
    )
  })
  it('names no price for a draft row, or one that is not a positive number', () => {
    const draft = editionStates([
      { ...pro, status: 'draft', renewalPrice: 199 },
    ])
    expect(draft['next-pro'].renewalPrice).toBeNull()
    for (const bad of [0, -5, NaN, Infinity, '199', undefined]) {
      expect(
        editionView(
          EDITIONS.connected[1],
          editionStates([{ ...pro, renewalPrice: bad }])
        ).term
      ).toBe('Updates: 12 months')
    }
  })
  it('says nothing about a term on a Lite card', () => {
    expect(editionView(EDITIONS.connected[0], {}).term).toBeNull()
  })
  it('puts Updates just before Price in both families', () => {
    for (const family of ['inside', 'connected']) {
      const labels = compareTable(family, {}).rows.map((r) => r.label)
      expect(labels.indexOf('Updates')).toBe(labels.indexOf('Price') - 1)
    }
  })
})
