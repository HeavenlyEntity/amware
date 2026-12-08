import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'

/* Relative imports and a mocked Resend: this module reaches no `@/` alias, so
   it runs in the engine project without one. */
const send = vi.fn().mockResolvedValue({})
// A class, not vi.fn: the module calls `new Resend(...)`, and an arrow
// function is not a constructor.
vi.mock('resend', () => ({
  Resend: class {
    emails = { send }
  },
}))

import {
  sendAccessLinkEmail,
  sendBoilerplateConfirmationEmail,
  sendLicenseLinkEmail,
  sendOverLimitEmail,
  sendRenewalReminderEmail,
  sendUpdatesEndedEmail,
  sendRenewalConfirmationEmail,
  notifyManualFulfilment,
} from '../fulfillment'

const body = () => send.mock.calls.at(-1)[0].text

beforeEach(() => {
  send.mockClear()
  process.env.NEXT_PUBLIC_SITE_URL = 'https://example.com'
})

describe('manual fulfilment alert', () => {
  const sale = {
    email: 'buyer@example.com',
    itemName: 'Quick key rotation guide',
    amount: 1200,
    currency: 'usd',
    paymentId: 'pay_guide',
  }

  afterEach(() => {
    delete process.env.CONTACT_NOTIFY_TO
  })

  it('tells the owner what was bought, by whom, and that it is theirs to deliver', async () => {
    process.env.CONTACT_NOTIFY_TO = 'owner@example.com'
    await notifyManualFulfilment(sale)

    expect(send).toHaveBeenCalledTimes(1)
    const mail = send.mock.calls[0][0]
    expect(mail.to).toBe('owner@example.com')
    expect(mail.replyTo).toBe('buyer@example.com')
    expect(mail.subject).toContain('Quick key rotation guide')
    // It is a sale to deliver, not a client arriving.
    expect(mail.subject).not.toMatch(/deposit/i)
    expect(mail.text).toContain('$12')
    expect(mail.text).toContain('buyer@example.com')
    expect(mail.text).toContain('pay_guide')
    expect(mail.text).not.toMatch(/deposit/i)
  })

  it('is silent when no owner address is configured', async () => {
    await notifyManualFulfilment(sale)
    expect(send).not.toHaveBeenCalled()
  })
})

describe('boilerplate confirmation email, the route to Pro', () => {
  const claim = {
    to: 'buyer@example.com',
    itemName: 'WareKit Next NetSuite (Lite)',
    githubUsername: 'octocat',
    repo: 'amwaredotdev/warekit-next-netsuite-lite',
    inviteUrl: 'https://github.com/o/r/invitations',
  }

  it('adds the same line as the claim page, with a link to Pro', async () => {
    await sendBoilerplateConfirmationEmail({
      ...claim,
      proPath: '/products/warekit-next-netsuite-pro',
    })
    const text = body()
    expect(text).toContain(
      'Pro adds licensing, roles, a typed data layer and more.'
    )
    expect(text).toContain(
      'https://example.com/products/warekit-next-netsuite-pro'
    )
    expect(text.match(/Pro adds licensing/g)).toHaveLength(1)
  })

  it('adds it to the manual branch too, since the claim result does', async () => {
    await sendBoilerplateConfirmationEmail({
      ...claim,
      inviteUrl: null,
      proPath: '/products/warekit-next-netsuite-pro',
    })
    expect(body()).toContain(
      'Pro adds licensing, roles, a typed data layer and more.'
    )
  })

  it('says nothing about Pro without a path, which is how every paid kit email stays as it was', async () => {
    await sendBoilerplateConfirmationEmail(claim)
    expect(body()).not.toMatch(/pro adds|typed data layer/i)
    await sendBoilerplateConfirmationEmail({ ...claim, proPath: null })
    expect(body()).not.toMatch(/pro adds|typed data layer/i)
  })

  it('leaves the line out rather than send a link that goes nowhere', async () => {
    delete process.env.NEXT_PUBLIC_SITE_URL
    await sendBoilerplateConfirmationEmail({
      ...claim,
      proPath: '/products/warekit-next-netsuite-pro',
    })
    expect(body()).not.toMatch(/pro adds/i)
    expect(body()).not.toContain('/products/')
  })
})

describe('boilerplate confirmation email', () => {
  it('repeats the username back, which is the only chance to catch a typo', async () => {
    await sendBoilerplateConfirmationEmail({
      to: 'buyer@example.com',
      itemName: 'SaaS Kit',
      githubUsername: 'octocat',
    })
    expect(body()).toContain('@octocat')
  })

  it('offers a correction route naming that account', async () => {
    await sendBoilerplateConfirmationEmail({
      to: 'buyer@example.com',
      itemName: 'SaaS Kit',
      githubUsername: 'octocat',
    })
    // Not just "contact us": the buyer must know what to say and why.
    expect(body()).toMatch(/reply to this email/i)
    expect(body()).toMatch(/not the right account/i)
  })

  it('says access is manual rather than implying it is automatic', async () => {
    await sendBoilerplateConfirmationEmail({
      to: 'buyer@example.com',
      itemName: 'SaaS Kit',
      githubUsername: 'octocat',
    })
    const text = body()
    expect(text).toMatch(/by hand/i)
    expect(text).toMatch(/not instant/i)
    // The regression this guards: a bare "shortly" with nothing behind it.
    expect(text).not.toMatch(/shortly/i)
  })

  it('commits to a window, so silence is measurable rather than ambiguous', async () => {
    await sendBoilerplateConfirmationEmail({
      to: 'buyer@example.com',
      itemName: 'SaaS Kit',
      githubUsername: 'octocat',
    })
    expect(body()).toMatch(/within one business day/i)
  })

  it('carries the accept link when an invitation really was sent', async () => {
    await sendBoilerplateConfirmationEmail({
      to: 'buyer@example.com',
      itemName: 'WareKit React NetSuite (Lite)',
      githubUsername: 'octocat',
      repo: 'amwaredotdev/warekit-react-netsuite-lite',
      inviteUrl:
        'https://github.com/amwaredotdev/warekit-react-netsuite-lite/invitations',
    })
    const text = body()
    expect(text).toContain(
      'https://github.com/amwaredotdev/warekit-react-netsuite-lite/invitations'
    )
    expect(text).toContain('amwaredotdev/warekit-react-netsuite-lite')
    // The buyer has access now. Telling them it takes a day would be a lie
    // in the other direction.
    expect(text).not.toMatch(/one business day/i)
    expect(text).not.toMatch(/by hand/i)
  })

  it('warns the invitation can lapse, without inventing a deadline', async () => {
    await sendBoilerplateConfirmationEmail({
      to: 'buyer@example.com',
      itemName: 'WareKit',
      githubUsername: 'octocat',
      inviteUrl: 'https://github.com/o/r/invitations',
    })
    const text = body()
    expect(text).toMatch(/lapse/i)
    expect(text).toMatch(/send another/i)
    /* GitHub's REST docs expose an `expired` flag on invitations but never
       publish the window. A number we cannot cite is a promise to a paying
       customer that we cannot keep, so the copy says invitations lapse and
       offers a replacement instead of naming days. */
    expect(text).not.toMatch(/seven days|7 days/i)
  })

  it('does not tell someone to accept an invitation they do not need', async () => {
    await sendBoilerplateConfirmationEmail({
      to: 'buyer@example.com',
      itemName: 'WareKit',
      githubUsername: 'octocat',
      repo: 'amwaredotdev/warekit-next-netsuite',
      alreadyHadAccess: true,
    })
    const text = body()
    expect(text).toMatch(/already has access/i)
    expect(text).toMatch(/nothing to accept/i)
    expect(text).not.toMatch(/one business day/i)
  })

  it('falls back to the manual promise when the invitation did not send', async () => {
    await sendBoilerplateConfirmationEmail({
      to: 'buyer@example.com',
      itemName: 'WareKit',
      githubUsername: 'octocat',
      inviteUrl: null,
    })
    const text = body()
    // It says the automatic attempt failed rather than implying it never
    // tried -- the buyer is owed the real reason they are waiting.
    expect(text).toMatch(/could not send/i)
    expect(text).toMatch(/by hand/i)
    expect(text).toMatch(/within one business day/i)
    expect(text).not.toMatch(/invitations$/m)
  })

  it('still reads correctly when no username reached the webhook', async () => {
    await sendBoilerplateConfirmationEmail({
      to: 'buyer@example.com',
      itemName: 'SaaS Kit',
    })
    const text = body()
    expect(text).not.toContain('@undefined')
    expect(text).toMatch(/gave at checkout/i)
    expect(text).toMatch(/reply to this email/i)
  })
})

/* The onboarding page tells the buyer the full key and the way back are in
   this email. These make that true. */
describe('the setup link and the license key', () => {
  const SETUP = 'https://www.amware.dev/checkout/onboarding?payment_id=pay_1'
  const KEY = 'WHOPKEY-4F2A-99C1-WXYZ'

  const branches = {
    'the invitation was sent': {
      inviteUrl: 'https://github.com/amwaredotdev/warekit/invitations',
    },
    'the buyer already had access': { alreadyHadAccess: true },
    'the invitation has to be sent by hand': { inviteUrl: null },
  }

  for (const [when, extra] of Object.entries(branches)) {
    it(`puts the setup link on its own line when ${when}`, async () => {
      await sendBoilerplateConfirmationEmail({
        to: 'buyer@example.com',
        itemName: 'WareKit Next NetSuite (Pro)',
        githubUsername: 'octocat',
        repo: 'amwaredotdev/warekit-next-netsuite',
        setupUrl: SETUP,
        ...extra,
      })
      const text = body()
      expect(text.split('\n')).toContain(SETUP)
      /* Not the onboardingUrl branch, which rewrites the email to ask for a
         GitHub account -- Whop already collected it at checkout. */
      expect(text).not.toMatch(/which GitHub account should receive/i)
    })
  }

  it('gives the full license key, since it goes to the buyer’s own address', async () => {
    await sendBoilerplateConfirmationEmail({
      to: 'buyer@example.com',
      itemName: 'WareKit Next NetSuite (Pro)',
      githubUsername: 'octocat',
      inviteUrl: 'https://github.com/o/r/invitations',
      licenseKey: KEY,
      setupUrl: SETUP,
    })
    expect(body().split('\n')).toContain(KEY)
  })

  it('mentions neither when neither exists', async () => {
    await sendBoilerplateConfirmationEmail({
      to: 'buyer@example.com',
      itemName: 'WareKit',
      githubUsername: 'octocat',
      inviteUrl: 'https://github.com/o/r/invitations',
    })
    const text = body()
    expect(text).not.toMatch(/license key/i)
    expect(text).not.toMatch(/setup page/i)
  })
})

describe('the license page link', () => {
  const LINK = 'https://example.com/access/seats/tok'

  it('goes to a single-developer buyer too', async () => {
    await sendBoilerplateConfirmationEmail({
      to: 'buyer@example.com',
      itemName: 'WareKit Next NetSuite (Pro)',
      githubUsername: 'octocat',
      inviteUrl: 'https://github.com/o/r/invitations',
      seats: 1,
      seatsUrl: LINK,
    })
    const text = body()
    expect(text).toContain(
      'Your license page, for your key, your team and upgrades:'
    )
    expect(text.split('\n')).toContain(LINK)
    expect(text).not.toMatch(/licence/i)
  })

  it('goes out with no seat count at all', async () => {
    await sendBoilerplateConfirmationEmail({
      to: 'buyer@example.com',
      itemName: 'WareKit Next NetSuite (Team)',
      githubUsername: 'octocat',
      seatsUrl: LINK,
    })
    expect(body().split('\n')).toContain(LINK)
  })

  it('is left out when there is no link to give', async () => {
    await sendBoilerplateConfirmationEmail({
      to: 'buyer@example.com',
      itemName: 'WareKit',
      githubUsername: 'octocat',
      seats: 5,
    })
    expect(body()).not.toMatch(/license page/i)
  })
})

describe('license link email', () => {
  const url = 'https://example.com/access/seats/signed-token'

  it('sends the link to the address it is given, and nowhere else', async () => {
    await sendLicenseLinkEmail({
      to: 'owner@acme.com',
      itemName: 'WareKit Next NetSuite (Pro)',
      url,
      reason: 'link',
    })
    expect(send).toHaveBeenCalledTimes(1)
    const mail = send.mock.calls[0][0]
    expect(mail.to).toBe('owner@acme.com')
    expect(mail.subject).toContain('WareKit Next NetSuite (Pro)')
    expect(mail.text).toContain(url)
    expect(mail.text).toMatch(/30 days/)
  })

  it('talks about upgrading when the reason is upgrade', async () => {
    await sendLicenseLinkEmail({
      to: 'owner@acme.com',
      itemName: 'WareKit',
      url,
      reason: 'upgrade',
    })
    const mail = send.mock.calls[0][0]
    expect(mail.subject).toMatch(/upgrade/i)
    expect(mail.text).toMatch(/upgrade/i)
    expect(mail.text).toMatch(/pay only the difference/i)
    expect(mail.text).toContain(url)
  })

  it('does not talk about upgrading for a plain link', async () => {
    await sendLicenseLinkEmail({
      to: 'owner@acme.com',
      itemName: 'WareKit',
      url,
      reason: 'link',
    })
    const mail = send.mock.calls[0][0]
    expect(mail.subject).not.toMatch(/upgrade/i)
    expect(mail.text).not.toMatch(/pay only the difference/i)
  })

  it('says license, never licence', async () => {
    for (const reason of ['link', 'upgrade']) {
      await sendLicenseLinkEmail({
        to: 'owner@acme.com',
        itemName: 'WareKit',
        url,
        reason,
      })
      const mail = send.mock.calls.at(-1)[0]
      expect(`${mail.subject} ${mail.text}`).not.toMatch(/licence/i)
    }
  })

  it('lets a send failure through, for the caller to report', async () => {
    send.mockRejectedValueOnce(new Error('resend is down'))
    await expect(
      sendLicenseLinkEmail({
        to: 'owner@acme.com',
        itemName: 'WareKit',
        url,
        reason: 'link',
      })
    ).rejects.toThrow('resend is down')
  })
})

/* Resend's SDK does not throw on a refused send: a rate limit or a bad from
   address resolves as `{ data: null, error }`. Each helper must turn that
   into a throw, or a caller reports a mail that never left as sent. */
describe('a send Resend refuses', () => {
  const refused = {
    data: null,
    error: {
      name: 'rate_limit_exceeded',
      message: 'Too many requests',
      statusCode: 429,
    },
  }
  const url = 'https://example.com/access/seats/signed-token'

  const calls = {
    sendLicenseLinkEmail: () =>
      sendLicenseLinkEmail({
        to: 'owner@acme.com',
        itemName: 'WareKit',
        url,
        reason: 'link',
      }),
    sendAccessLinkEmail: () =>
      sendAccessLinkEmail({
        to: 'buyer@example.com',
        itemName: 'A guide',
        token: 'tok',
      }),
    sendBoilerplateConfirmationEmail: () =>
      sendBoilerplateConfirmationEmail({
        to: 'buyer@example.com',
        itemName: 'SaaS Kit',
        githubUsername: 'octocat',
      }),
    notifyManualFulfilment: () => {
      process.env.CONTACT_NOTIFY_TO = 'owner@example.com'
      return notifyManualFulfilment({
        email: 'buyer@example.com',
        itemName: 'A guide',
        amount: 1200,
        currency: 'usd',
        paymentId: 'pay_1',
      })
    },
  }

  afterEach(() => {
    delete process.env.CONTACT_NOTIFY_TO
  })

  it.each(Object.keys(calls))(
    '%s throws when Resend answers with an error',
    async (name) => {
      send.mockResolvedValueOnce(refused)
      await expect(calls[name]()).rejects.toThrow(/rate_limit_exceeded/)
    }
  )

  it.each(Object.keys(calls))(
    '%s resolves when Resend accepts the email',
    async (name) => {
      send.mockResolvedValueOnce({ data: { id: 'em_1' }, error: null })
      await expect(calls[name]()).resolves.toBeUndefined()
    }
  )

  it('does not put the recipient in the error it throws', async () => {
    send.mockResolvedValueOnce(refused)
    const err = await calls.sendLicenseLinkEmail().catch((e) => e)
    expect(err.message).not.toContain('owner@acme.com')
  })
})

describe('over-limit email', () => {
  const args = {
    to: 'owner@example.com',
    accountId: '7654321',
    used: 1,
    limit: 1,
    url: 'https://example.com/access/seats/tok',
  }

  it('tells the owner which account, the count, and where to go', async () => {
    await sendOverLimitEmail(args)

    expect(send).toHaveBeenCalledTimes(1)
    const mail = send.mock.calls[0][0]
    expect(mail.to).toBe('owner@example.com')
    expect(mail.subject).toContain('7654321')
    expect(body()).toContain('covers 1 account and 1 is already in use')
    expect(body()).toContain('https://example.com/access/seats/tok')
    expect(body()).toContain('Nothing is blocked')
    expect(body()).not.toMatch(/licence/i)
  })

  it('uses plurals for more than one account', async () => {
    await sendOverLimitEmail({ ...args, used: 3, limit: 3 })
    expect(body()).toContain('covers 3 accounts and 3 are already in use')
  })

  it('throws when Resend refuses, so the caller does not mark it sent', async () => {
    send.mockResolvedValueOnce({
      data: null,
      error: { name: 'rate_limit_exceeded', message: 'Slow down' },
    })
    await expect(sendOverLimitEmail(args)).rejects.toThrow(/refused/)
  })
})

/* A Standard licence has no key and no NetSuite accounts. The NetSuite
   bodies are pinned to the exact text sent before `usesKey` existed, so the
   flag's default can never change what a NetSuite buyer reads. */
describe('the emails a kit without a key sends', () => {
  const SEATS = 'https://example.com/access/seats/tok'
  const LICENSE = 'https://example.com/access/seats/lic'
  const LAPSE =
    'This link is personal to you and expires in 30 days. If it has lapsed, open it and I will email a new one, or ask for one at https://example.com/access/resend.'
  const confirmation = {
    to: 'buyer@example.com',
    itemName: 'WareKit Pro',
    githubUsername: 'octocat',
    repo: 'amwaredotdev/warekit',
    inviteUrl: 'https://github.com/amwaredotdev/warekit/invitations',
    seatsUrl: SEATS,
  }

  it('sends the NetSuite purchase confirmation exactly as before', async () => {
    await sendBoilerplateConfirmationEmail(confirmation)
    expect(body()).toBe(`Thanks for buying WareKit Pro.

A GitHub invitation for amwaredotdev/warekit is waiting for @octocat. Accept it here:
https://github.com/amwaredotdev/warekit/invitations

GitHub also emails you the invitation, and that one does sometimes land in spam. Invitations do lapse if they sit unaccepted — if yours has, reply to this email and I will send another.

If @octocat is not the right account, reply to this email and I will fix it.

— Alec

Your license page, for your key, your team and upgrades:
${SEATS}

Keep that link — it is how you get back to your license, and it does not need an account.`)
  })

  it('sends the same confirmation when usesKey is true', async () => {
    await sendBoilerplateConfirmationEmail(confirmation)
    const before = body()
    await sendBoilerplateConfirmationEmail({ ...confirmation, usesKey: true })
    expect(body()).toBe(before)
  })

  it('drops the key, and only the key, from a Standard confirmation', async () => {
    await sendBoilerplateConfirmationEmail({
      ...confirmation,
      itemName: 'WareKit Standard Pro',
      usesKey: false,
    })
    const text = body()
    expect(text).not.toMatch(/\bkey\b/i)
    expect(text).not.toMatch(/netsuite/i)
    expect(text).toContain(
      `Your license page, for your team and upgrades:\n${SEATS}`
    )
  })

  it('sends the NetSuite license link email exactly as before', async () => {
    await sendLicenseLinkEmail({
      to: 'owner@example.com',
      itemName: 'WareKit',
      url: LICENSE,
      reason: 'link',
    })
    expect(body()).toBe(
      `Here is your license page for WareKit, for your key, your developers and upgrades.\n\n${LICENSE}\n\n${LAPSE}\n\n— Alec`
    )
  })

  it('sends the NetSuite upgrade email exactly as before', async () => {
    await sendLicenseLinkEmail({
      to: 'owner@example.com',
      itemName: 'WareKit',
      url: LICENSE,
      reason: 'upgrade',
    })
    expect(body()).toBe(
      `Here is your license page for WareKit. Open it to upgrade.\n\nOn Pro, you pay only the difference for Team, and your code, repo and key stay the same.\n\n${LICENSE}\n\n${LAPSE}\n\n— Alec`
    )
  })

  it.each(['link', 'upgrade'])(
    'drops the key, and only the key, from a Standard %s email',
    async (reason) => {
      await sendLicenseLinkEmail({
        to: 'owner@example.com',
        itemName: 'WareKit Standard Pro',
        url: LICENSE,
        reason,
        usesKey: false,
      })
      const text = body()
      expect(text).not.toMatch(/\bkey\b/i)
      expect(text).not.toMatch(/netsuite/i)
      expect(text).toContain(
        reason === 'upgrade'
          ? 'On Pro, you pay only the difference for Team, and your code and repo stay the same.'
          : 'Here is your license page for WareKit Standard Pro, for your developers and upgrades.'
      )
    }
  )
})

describe('renewal emails', () => {
  const base = {
    to: 'owner@example.com',
    kitName: 'WareKit Next NetSuite (Pro)',
    until: '2027-12-10T15:00:00.000Z',
    price: 199,
    url: 'https://example.com/access/seats/tok',
  }

  it('first reminder names the date, the price, the new date and the link', async () => {
    await sendRenewalReminderEmail({ ...base, which: 'first' })
    const mail = send.mock.calls.at(-1)[0]
    expect(mail.to).toBe('owner@example.com')
    expect(mail.subject).toBe(
      'Your WareKit Next NetSuite (Pro) updates end on 10 December 2027'
    )
    expect(body()).toContain('$199.00')
    expect(body()).toContain('10 December 2028')
    expect(body()).toContain('every NetSuite release')
    expect(body()).toContain(base.url)
  })
  it('last reminder is shorter and says the same date and price', async () => {
    await sendRenewalReminderEmail({ ...base, which: 'first' })
    const first = body()
    await sendRenewalReminderEmail({ ...base, which: 'last' })
    expect(body().length).toBeLessThan(first.length)
    expect(body()).toContain('10 December 2027')
    expect(body()).toContain('$199.00')
  })
  it('says access ends through this license, never that every developer loses it', async () => {
    for (const which of ['first', 'last']) {
      await sendRenewalReminderEmail({ ...base, which })
      expect(body()).toContain(
        'If you do not renew, repository access through this license ends on 10 December 2027. The code you already have keeps working, and so does everything you built with it.'
      )
      expect(body()).not.toContain('lose access')
    }
  })
  it('never invents a price the kit row does not have', async () => {
    await sendRenewalReminderEmail({ ...base, price: null, which: 'first' })
    expect(body()).toContain('Get in touch for your renewal price.')
    expect(body()).not.toMatch(/\$\d/)
    await sendUpdatesEndedEmail({ ...base, endedOn: base.until, price: null })
    expect(body()).not.toMatch(/\$\d/)
  })
  it('ended notice says access ended and the code keeps working', async () => {
    await sendUpdatesEndedEmail({ ...base, endedOn: base.until })
    expect(send.mock.calls.at(-1)[0].subject).toBe(
      'Your WareKit Next NetSuite (Pro) updates ended on 10 December 2027'
    )
    expect(body()).toContain('Your code keeps working')
    expect(body()).toContain('$199.00')
    expect(body()).toContain(
      'so repository access through this license has ended.'
    )
    expect(body()).not.toContain('no longer have access')
  })
  it('confirmation repeats the new date and the price, and mentions invitations only when access came back', async () => {
    await sendRenewalConfirmationEmail({
      ...base,
      until: '2028-12-10T15:00:00.000Z',
      restored: false,
    })
    expect(send.mock.calls.at(-1)[0].subject).toBe(
      'Your WareKit Next NetSuite (Pro) updates now run until 10 December 2028'
    )
    expect(body()).toContain('$199.00')
    expect(body()).not.toContain('invitation')
    await sendRenewalConfirmationEmail({
      ...base,
      until: '2028-12-10T15:00:00.000Z',
      restored: true,
    })
    expect(body()).toContain('new invitation')
  })
  it('throws when Resend refuses', async () => {
    send.mockResolvedValueOnce({
      error: { name: 'rate_limit', message: 'slow' },
    })
    await expect(
      sendRenewalConfirmationEmail({ ...base, restored: false })
    ).rejects.toThrow(/Resend refused/)
  })
})
