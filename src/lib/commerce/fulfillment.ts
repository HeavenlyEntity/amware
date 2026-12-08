import { Resend } from 'resend'
import { depositTerms } from '../services/deposit-terms'
import { formatTermDate, nextUntil, priceLabel } from './licenseTerm'

let resend: Resend | null = null

function getResend(): Resend {
  if (!resend) resend = new Resend(process.env.RESEND_API_KEY)
  return resend
}
const FROM = process.env.RESEND_FROM || 'Amware <hello@amware.dev>'
/* Read at call time, like the signing secret: a value captured at import is
   whatever the environment held then. */
const site = () => process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') || ''

/* Resend's SDK does not throw on a refused send. A non-2xx answer (a rate
 * limit, a bad from address, a quota) resolves as `{ data: null, error }`, so
 * a bare `await emails.send(...)` reads as success when nothing went out.
 * Every helper here goes through this, so "a failed send throws" is true and
 * each caller's own catch decides what a failure means. The error is rethrown
 * with Resend's name and message, which carry no recipient address. */
type Message = Parameters<Resend['emails']['send']>[0]
async function deliver(message: Message): Promise<void> {
  const { error } = (await getResend().emails.send(message)) ?? {}
  if (error) {
    throw new Error(
      `Resend refused the email${error.name ? ` (${error.name})` : ''}: ${
        error.message ?? 'no detail'
      }`
    )
  }
}

export async function sendAccessLinkEmail(args: {
  to: string
  itemName: string
  token: string
}): Promise<void> {
  const SITE = site()
  if (!SITE)
    throw new Error('NEXT_PUBLIC_SITE_URL is required to send access links')
  const url = `${SITE}/access/${args.token}`
  await deliver({
    from: FROM,
    to: args.to,
    subject: `Your access to ${args.itemName}`,
    text: `Thanks for your purchase of ${args.itemName}.\n\nAccess it here:\n${url}\n\nThis link is personal to you and expires in 30 days. You can request a fresh link any time at ${SITE}/access/resend.\n\n— Alec`,
  })
}

/* A link to the license page, sent on request: from the expired-link door on
 * that page and from /access/resend. Not a receipt, so it says nothing about
 * a purchase, only where the license is and how long the link lasts.
 *
 * `url` is the whole address, built by the caller from the site URL, so this
 * sends exactly what it is handed and cannot be steered by anything else.
 * A failed send throws: each caller reports it in its own words, and the
 * resend page swallows it to keep its answer the same for every email. */
export async function sendLicenseLinkEmail(args: {
  to: string
  itemName: string
  url: string
  /** `upgrade` is a buyer who came from "Already on Pro? Pay only the
      difference", so the mail says what the link is for. */
  reason: 'link' | 'upgrade'
  /** False for a kit whose license has no key (`tracksAccounts` in
      license.js), so the mail does not mention one. Defaults to true. */
  usesKey?: boolean
}): Promise<void> {
  const SITE = site()
  const usesKey = args.usesKey ?? true
  const lapse = `This link is personal to you and expires in 30 days. If it has lapsed, open it and I will email a new one${
    SITE ? `, or ask for one at ${SITE}/access/resend` : ''
  }.`
  const upgrade = args.reason === 'upgrade'
  await deliver({
    from: FROM,
    to: args.to,
    subject: upgrade
      ? `Upgrade your ${args.itemName} license`
      : `Your ${args.itemName} license page`,
    text: upgrade
      ? `Here is your license page for ${
          args.itemName
        }. Open it to upgrade.\n\nOn Pro, you pay only the difference for Team, and your ${
          usesKey ? 'code, repo and key stay' : 'code and repo stay'
        } the same.\n\n${args.url}\n\n${lapse}\n\n— Alec`
      : `Here is your license page for ${args.itemName}, for ${
          usesKey ? 'your key, ' : ''
        }your developers and upgrades.\n\n${args.url}\n\n${lapse}\n\n— Alec`,
  })
}

/* The one automated notice about accounts: a deploy reported a NetSuite
 * account the license has no room for. The person deploying may not be the
 * person who pays, so the owner is told once per account, with a link to the
 * license page where the options are. Nothing is blocked, and the mail says
 * so. `url` is the whole address, built by the caller. A failed send throws,
 * and the caller leaves the account unmarked so the next report tries again. */
export async function sendOverLimitEmail(args: {
  to: string
  accountId: string
  used: number
  limit: number
  url: string
}): Promise<void> {
  const SITE = site()
  const lapse = `This link is personal to you and expires in 30 days. If it has lapsed, open it and I will email a new one${
    SITE ? `, or ask for one at ${SITE}/access/resend` : ''
  }.`
  await deliver({
    from: FROM,
    to: args.to,
    subject: `NetSuite account ${args.accountId} is over your WareKit license limit`,
    text: `A deploy just reported NetSuite account ${
      args.accountId
    } on your WareKit license. The license covers ${args.limit} account${
      args.limit === 1 ? '' : 's'
    } and ${args.used} ${
      args.used === 1 ? 'is' : 'are'
    } already in use, so this one is over.

Nothing is blocked and nothing has stopped working. Your license page lists the accounts and the options: remove an account that was added by mistake, or upgrade.

${args.url}

${lapse}

You get this notice once for each account.

— Alec`,
  })
}

/* The renewal emails. A license's updates run for 12 months; the owner hears
 * 30 days before the end, 7 days before, on the day, and gets a receipt when
 * they renew. The reason given for the yearly charge is that it keeps the kit
 * working with every NetSuite release.
 *
 * A price is never invented: when the kit row has none, the sentence that
 * would carry it says to get in touch instead, and no dollar figure appears.
 * A failed send throws, and the caller decides what that means. */
// TODO(alec): confirm this wording.
const GET_IN_TOUCH = 'Get in touch for your renewal price.'

function renewalLapse(): string {
  const SITE = site()
  // TODO(alec): confirm this wording.
  return `This link is personal to you and expires in 30 days. If it has lapsed, open it and I will email a new one${
    SITE ? `, or ask for one at ${SITE}/access/resend` : ''
  }.`
}

/* The 30-day (`first`) and 7-day (`last`) reminders: the date updates end,
 * what renewing costs and adds, and the link. Throws when the send fails. */
export async function sendRenewalReminderEmail(args: {
  to: string
  kitName: string
  until: string
  price: number | null
  url: string
  which: 'first' | 'last'
}): Promise<void> {
  const date = formatTermDate(args.until)
  const next = formatTermDate(nextUntil(args.until, args.until) ?? '')
  const price = priceLabel(args.price)
  const offer = price
    ? // TODO(alec): confirm this wording.
      `Renew for ${price} to add 12 months, to ${next}.`
    : GET_IN_TOUCH
  const lapse = renewalLapse()
  // TODO(alec): confirm this wording.
  const subject = `Your ${args.kitName} updates end on ${date}`
  // TODO(alec): confirm this wording.
  const text =
    args.which === 'first'
      ? `Your WareKit license includes updates until ${date}. Updates keep the kit working with every NetSuite release.

${offer}

If you do not renew, repository access through this license ends on ${date}. The code you already have keeps working, and so does everything you built with it.

Renew from your license page:
${args.url}

${lapse}

— Alec`
      : `A reminder: your WareKit updates end on ${date}. ${offer}

If you do not renew, repository access through this license ends on ${date}. The code you already have keeps working, and so does everything you built with it.

${args.url}

${lapse}

— Alec`
  await deliver({ from: FROM, to: args.to, subject, text })
}

/* The notice on the day updates end: access has ended, the code keeps
 * working, and how to get it back. `endedOn` is the end date. Throws when the
 * send fails. */
export async function sendUpdatesEndedEmail(args: {
  to: string
  kitName: string
  endedOn: string
  price: number | null
  url: string
}): Promise<void> {
  const date = formatTermDate(args.endedOn)
  const price = priceLabel(args.price)
  const lapse = renewalLapse()
  const offer = price
    ? // TODO(alec): confirm this wording.
      `Renew for ${price} to get 12 months of updates from the day you pay, and repository access back for everyone on your license:`
    : GET_IN_TOUCH
  // TODO(alec): confirm this wording.
  const subject = `Your ${args.kitName} updates ended on ${date}`
  // TODO(alec): confirm this wording.
  const text = `Your WareKit license's 12 months of updates ended on ${date}, so repository access through this license has ended.

Your code keeps working, and so does everything you built with it. Your license key still works.

${offer}
${args.url}

${lapse}

— Alec`
  await deliver({ from: FROM, to: args.to, subject, text })
}

/* The receipt for a renewal: the new end date and what was paid. `restored`
 * is true when access had ended and is back, which sends fresh invitations.
 * Throws when the send fails. */
export async function sendRenewalConfirmationEmail(args: {
  to: string
  kitName: string
  until: string
  price: number | null
  restored: boolean
}): Promise<void> {
  const date = formatTermDate(args.until)
  const price = priceLabel(args.price)
  // TODO(alec): confirm this wording.
  const subject = `Your ${args.kitName} updates now run until ${date}`
  const thanks = price
    ? // TODO(alec): confirm this wording.
      `Thanks for renewing. Your ${price} renewal is in, and your WareKit updates now run until ${date}.`
    : // TODO(alec): confirm this wording.
      `Thanks for renewing. Your WareKit updates now run until ${date}.`
  const back = args.restored
    ? // TODO(alec): confirm this wording.
      '\n\nRepository access is back for everyone on your license. GitHub sends each of them a new invitation to accept.'
    : ''
  // TODO(alec): confirm this wording.
  const text = `${thanks}${back}

— Alec`
  await deliver({ from: FROM, to: args.to, subject, text })
}

/* How long a buyer should wait before assuming something went wrong. Change
 * this and the email changes with it -- it is a commitment, so it lives where
 * it can be found rather than buried in a sentence. */
const INVITE_WINDOW = 'one business day'

/* Two emails, because there are two truths.
 *
 * When the invitation actually went out, the email says so and carries the
 * link to accept it. When it did not -- no token configured, GitHub
 * unreachable, a repository the token cannot see -- the email falls back to
 * describing the manual process, which is what really happens next.
 *
 * The old copy said an invitation would arrive "shortly" in both cases.
 * Nothing sent one. A promise the system cannot keep costs more than a slower
 * promise it can, so neither branch claims more than it did.
 *
 * Both repeat the username back. That is the single moment a buyer can catch
 * their own typo -- after this, the next signal is an invitation that never
 * arrives, by which point they have paid and have no way to correct it.
 */
export async function sendBoilerplateConfirmationEmail(args: {
  to: string
  itemName: string
  githubUsername?: string
  /** `owner/repo`, so the buyer can tell which kit was granted. */
  repo?: string
  /** GitHub's accept link. Present only when an invitation really was sent. */
  inviteUrl?: string | null
  /** True when GitHub reports the buyer already had access. */
  alreadyHadAccess?: boolean
  /** Signed link to the license page. Sent to every paid kit buyer. */
  seatsUrl?: string | null
  /** Still passed by the Whop webhook; the email no longer reads it. */
  seats?: number
  /** Signed link back to the setup page, for a buyer who closed the tab. */
  onboardingUrl?: string | null
  /**
   * The Whop setup page for this purchase. Appended as its own line to
   * whichever branch applies -- unlike `onboardingUrl`, it asks nothing.
   */
  setupUrl?: string | null
  /** The full license key. This email goes only to the buyer's own address. */
  licenseKey?: string | null
  /** Path to the Pro product page, passed only by a Lite claim while Pro is
      on sale. It adds the one line on what Pro adds. */
  proPath?: string | null
  /** False for a kit whose license has no key (`tracksAccounts` in
      license.js), so the license page line does not mention one. Defaults
      to true. */
  usesKey?: boolean
}): Promise<void> {
  const usesKey = args.usesKey ?? true
  const target = args.githubUsername
    ? `@${args.githubUsername}`
    : 'the GitHub account you gave at checkout'

  const correction = args.githubUsername
    ? `\n\nIf @${args.githubUsername} is not the right account, reply to this email and I will fix it.`
    : '\n\nIf you need access sent to a different account, reply to this email.'

  const repoName = args.repo ? ` for ${args.repo}` : ''

  let body: string

  /* The normal path now: paid, but the kit cannot be sent anywhere until the
     buyer says which GitHub account it goes to. That question is asked on the
     page they were redirected to, and this email is the way back to it --
     otherwise a closed tab means the only route is browser history. */
  if (args.onboardingUrl) {
    body = `Thanks for buying ${args.itemName}.

One thing left: tell me which GitHub account should receive the repository.

${args.onboardingUrl}

That link is yours. It is how you set up access, and how you get back to the setup page later.

— Alec`
  } else if (args.alreadyHadAccess) {
    body = `Thanks for buying ${args.itemName}.

${target} already has access to the repository${repoName}, so there is nothing to accept — open it and clone.${correction}

— Alec`
  } else if (args.inviteUrl) {
    body = `Thanks for buying ${args.itemName}.

A GitHub invitation${repoName} is waiting for ${target}. Accept it here:
${args.inviteUrl}

GitHub also emails you the invitation, and that one does sometimes land in spam. Invitations do lapse if they sit unaccepted — if yours has, reply to this email and I will send another.${correction}

— Alec`
  } else {
    body = `Thanks for buying ${args.itemName}.

I could not send the GitHub invitation automatically, so I am granting access by hand — which means it is not instant. You will get an invitation${repoName} to ${target} within ${INVITE_WINDOW}.${correction}

GitHub sends its own email when the invitation goes out, and it does sometimes land in spam.

— Alec`
  }

  /* Appended rather than woven into each branch: whether the invitation sent
     is a different question from where the license lives, and this half of
     the email should read the same either way. Every paid kit gets it, not
     only a multi-developer one, because a Pro buyer upgrades from here. */
  if (args.seatsUrl) {
    body += `

Your license page, for ${usesKey ? 'your key, ' : ''}your team and upgrades:
${args.seatsUrl}

Keep that link — it is how you get back to your license, and it does not need an account.`
  }

  /* The setup page shows the key masked and says the full one is here; this
     is what makes that true. Safe in full because this email only ever goes
     to the buyer's own address. */
  if (args.licenseKey) {
    body += `

Your license key:
${args.licenseKey}`
  }

  /* Appended to every branch, like the seats, and never by way of the
     onboardingUrl branch above: that one rewrites the email to ask for a
     GitHub account, which Whop already collected at checkout. This is only
     the way back to the page, which tells buyers it is in this email. */
  if (args.setupUrl) {
    body += `

Your setup page, with the repository and what to do next:
${args.setupUrl}

Keep that link — it is how you get back to the page.`
  }

  /* The Lite claim's one line on Pro, the same words as on the claim page.
     Left out without a site URL: a relative link in an email goes nowhere, and
     this is a pointer, not something to fail a send over. */
  if (args.proPath && site()) {
    // TODO(alec): confirm this wording.
    body += `

Pro adds licensing, roles, a typed data layer and more.
${site()}${args.proPath}`
  }

  await deliver({
    from: FROM,
    to: args.to,
    subject: `Your purchase of ${args.itemName}`,
    text: body,
  })
}

/* The deposit that starts an engagement, taken on Whop. There is nothing
   to deliver; the receipt's job is to say what the money did (it is
   credited, not spent) and what happens next, and to put the booking link
   in front of anyone who paid before booking the call. Amount is in cents,
   as the purchases table stores it. */
function money(cents: number, currency: string): string {
  const major = cents / 100
  const code = currency.toUpperCase()
  if (code === 'USD') {
    return `$${major.toLocaleString('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    })}`
  }
  return `${major.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })} ${code}`
}

export async function sendDepositReceivedEmail(args: {
  to: string
  name?: string
  serviceName: string
  amount: number
  currency: string
  bookingUrl?: string | null
  serviceSlug?: string | null
}): Promise<void> {
  const greeting = args.name ? `Hi ${args.name.split(' ')[0]},` : 'Hi,'
  const terms = depositTerms(args.serviceSlug)
  const booking = args.bookingUrl
    ? `\n\nIf we have not spoken yet, book the intro call here and we will start from there:\n${args.bookingUrl}`
    : ''
  await deliver({
    from: FROM,
    to: args.to,
    subject: `Your ${money(args.amount, args.currency)} deposit for ${
      args.serviceName
    } is in`,
    text: `${greeting}

Your ${money(args.amount, args.currency)} deposit for the ${args.serviceName}${
      terms.emailNoun
    } is received. ${terms.emailLine}${booking}

I will be in touch within one business day to ${
      terms.emailClosing
    }. Reply to this email any time.

— Alec`,
  })
}

/* The owner's heads-up. A deposit is a client arriving, which is worth an
   interruption in a way a $12 download is not. Silent when no address is
   configured. */
export async function notifyDepositReceived(args: {
  email: string
  serviceName: string
  amount: number
  currency: string
  paymentId: string
}): Promise<void> {
  const to = process.env.CONTACT_NOTIFY_TO
  if (!to) return
  await deliver({
    from: FROM,
    to,
    replyTo: args.email,
    subject: `Deposit received: ${args.serviceName} from ${args.email}`,
    text: `${money(args.amount, args.currency)} for ${
      args.serviceName
    }\nFrom: ${args.email}\nWhop payment: ${
      args.paymentId
    }\n\nReply to this email to reach them.`,
  })
}

/* The owner's heads-up for a Whop sale nothing here delivers: a product that
   is not a kit, or a course. The purchase is recorded as pending, Whop sends
   the buyer its own receipt, and this email is the only signal that someone
   has paid and is waiting -- so it says what to deliver, not that a client
   arrived. Silent when no address is configured, like notifyDepositReceived.
   Amount is in cents. */
export async function notifyManualFulfilment(args: {
  email: string
  itemName: string
  amount: number
  currency: string
  paymentId: string
}): Promise<void> {
  const to = process.env.CONTACT_NOTIFY_TO
  if (!to) return
  await deliver({
    from: FROM,
    to,
    replyTo: args.email,
    subject: `To deliver by hand: ${args.itemName} for ${args.email}`,
    text: `${money(args.amount, args.currency)} for ${args.itemName}\nFrom: ${
      args.email
    }\nWhop payment: ${
      args.paymentId
    }\n\nNothing delivers this automatically. The purchase is recorded as pending: send it to them, then mark it sent.\n\nReply to this email to reach them.`,
  })
}
