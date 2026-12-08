import Link from 'next/link'
import { CalendarCheck } from 'lucide-react'
import { AccountList, SeatManager } from '@/components/commerce/SeatManager'
import { LicenseKey } from '@/components/commerce/LicenseKey'
import { PendingRefresh } from '@/components/commerce/PendingRefresh'
import { UpgradeButton } from '@/components/commerce/UpgradeButton'
import { RenewButton } from '@/components/commerce/RenewButton'
import { TrackPurchase } from '@/components/analytics/TrackPurchase'
/* From the plain module, never from PendingRefresh.jsx: on the server this
   file would get a client reference for the constant, not the number. */
import { MAX_ATTEMPTS } from '@/lib/commerce/pendingRefresh'
import {
  kitName,
  tierRank,
  tracksAccounts as stackTracksAccounts,
  upgradeReturn,
} from '@/lib/commerce/license'
import { listSeats } from '@/lib/commerce/seats'
import {
  formatTermDate,
  priceLabel,
  renewalReturn,
} from '@/lib/commerce/licenseTerm'

/* The license page, for the whole license rather than one purchase.
 *
 * Order is the point: which kit and tier, then what is used against what the
 * tier allows, then the key. Whatever the buyer can act on sits under the
 * usage it relates to. Developers are in SeatManager because that count
 * changes without a reload; the NetSuite accounts are static, so they go into
 * the same usage card as its children.
 *
 * A server component. Only the key (a button needs state) and the developer
 * form are client components, so the rest of the license -- ids, invite links,
 * Creem instance ids -- never reaches the browser. It receives plain data and
 * never reads the database, which is the page's job.
 *
 * Remove for a developer or an account lives in the same client components
 * (a Creem instance id is dropped here, before the list is handed over).
 * Other tasks add to this, so each section stands alone: the upgrade action
 * and its states, an expired link, and Enterprise. `action` is what
 * `nextAction` decided.
 *
 * The one action sits between the usage and the add form, in SeatManager's
 * `afterUsage` slot. It is, in turn:
 *  - "Confirming your upgrade" while `upgraded` names a tier the license has
 *    not reached yet, with no button at all, so no one pays twice. The page
 *    checks again until `attempt` runs out, then offers a refresh and contact.
 *  - "You're on Team." once the license has reached it, which also reports
 *    `sale`, the row that paid for it, to the funnel.
 *  - "Move to Team" for a Pro license, when `upgrade` has the numbers.
 *  - "Complete your Enterprise upgrade" when the license holds a quote and is
 *    not Enterprise yet, with the terms the quote sets. A brand new Enterprise
 *    license has no tier until this is paid, which is not a refund, so it gets
 *    the same offer instead of the refunded notice.
 *  - "Talk to me about Enterprise" for a Team license at a limit.
 * The action is the page's one teal button. The add-developer button is quiet
 * so that this is the only one, whenever there is one.
 * `upgraded` is read from the URL, which anyone can write. It only picks
 * wording, compared with the tier the database holds. It unlocks nothing.
 *
 * `term` is the license's 12 months of updates, built by the page from
 * `termState` and the kit row (null for Lite and for a license with no date,
 * which shows nothing). It sits between the intro and the developers, in a
 * panel of its own, and says, in this order: when updates end, what a renewal
 * costs, what renewing does. The end date is the panel's figure, so it is the
 * largest thing in it; `left` is the page's "12 months left" beside it.
 * Renew is quiet while updates run and the one teal button once they have
 * ended; then the upgrade and the add form are hidden (removing a developer,
 * the key and the NetSuite accounts stay). With no price or no renewal
 * product on the kit row there is no Renew button and the page says to get in
 * touch. `renewed` is the `?renewed=` value, the end date before the buyer
 * paid, read from the URL, which anyone can write: it only picks wording, by
 * comparing it with the date the database holds. It unlocks nothing.
 *
 * `refunded` says the purchase on this link was refunded. A license that began
 * as a free Lite claim falls back to `lite` on a Pro refund, not to no tier,
 * and its page says the same thing as any other refund.
 *
 * @param {{
 *   token: string,
 *   license: {
 *     tier?: string | null,
 *     seatMembers?: Array<{ githubUsername?: string | null }> | null,
 *     accounts?: Array<{ accountId: string, status?: string | null }> | null,
 *   },
 *   product: { name?: string | null, githubRepo?: string | null } | null,
 *   limits: { seats: number, accounts: number | null },
 *   keyValue: string | null,
 *   action?: { kind: string | null, urgent: boolean } | null,
 *   upgrade?: {
 *     cost: number,
 *     seats: number,
 *     accounts: number | null,
 *     slug?: string | null,
 *     name?: string | null,
 *   } | null,
 *   upgraded?: string | null,
 *   term?: {
 *     until: string | null,
 *     ended: boolean,
 *     selfRenew: boolean,
 *     renewOpen: boolean,
 *     renewOpensOn: string | null,
 *     nextUntil: string | null,
 *     left?: string | null,
 *     price: number | null,
 *     canRenew: boolean,
 *   } | null,
 *   renewed?: string | null,
 *   refunded?: boolean,
 *   sale?: {
 *     eventId: string,
 *     value: number,
 *     currency: string,
 *     contentName?: string,
 *   } | null,
 *   attempt?: number,
 *   repo?: string | null,
 * }} props
 */

const linkClass =
  'text-teal-700 underline underline-offset-4 dark:text-teal-300'

/* Where "Talk to me about Enterprise" goes. The kit and tier travel as ids and
   are turned into words on the far side, which only accepts the ones it knows;
   `kitEnterpriseSubject` builds the subject there. */
const enterpriseContactHref = (license) =>
  `/contact/enterprise?${new URLSearchParams({
    kit: license.stack ?? '',
    tier: license.tier ?? '',
  })}`

const TIER_LABEL = {
  lite: 'Lite',
  pro: 'Pro',
  team: 'Team',
  enterprise: 'Enterprise',
}

function Heading({ kicker, children }) {
  return (
    <>
      <p className="amw-kicker">{kicker}</p>
      <h1
        className="mt-3 text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 md:text-4xl"
        style={{ fontFamily: 'Layer, sans-serif' }}
      >
        {children}
      </h1>
    </>
  )
}

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`

/* What the higher tier adds, from the kit row rather than from copy. */
const gains = ({ seats, accounts }) =>
  accounts == null
    ? plural(seats, 'developer')
    : `${plural(seats, 'developer')} and ${plural(
        accounts,
        'NetSuite account'
      )}`

/* The terms of a quote, from the license's own overrides. Said only when both
   numbers are there, since half a quote is not one. */
const quoteTerms = (license, product) => {
  const counts = stackTracksAccounts(license?.stack ?? product?.stack)
  return Number.isFinite(license?.seatOverride) &&
    (!counts || Number.isFinite(license?.accountOverride))
    ? `Your quote covers ${gains({
        seats: license.seatOverride,
        accounts: counts ? license.accountOverride : null,
      })}.`
    : null
}

/* The Enterprise payment. It is the page's one action, so it is always the
   teal one. */
function EnterpriseQuote({ token, license, product, name }) {
  const terms = quoteTerms(license, product)
  return (
    <div>
      <UpgradeButton
        token={token}
        target="enterprise"
        urgent
        contentId={`${license.stack}-enterprise`}
        contentName={`${name} (Enterprise)`}
      >
        Complete your Enterprise upgrade
      </UpgradeButton>
      {terms && (
        <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">{terms}</p>
      )}
    </div>
  )
}

/* Said while a payment is on its way and again once the checks run out, so a
   buyer who has just paid is never invited to pay a second time. `what` is
   the payment, and `param` and `value` are the URL parameter that names it,
   kept through every re-check. Once the checks run out a renewal also offers
   the license page without that parameter: a payment that never completed
   would otherwise leave the owner on this state with no Renew button. */
function Confirming({ token, what, param, value, attempt }) {
  const checking = attempt < MAX_ATTEMPTS
  return (
    <div>
      <p
        role="status"
        className="text-sm font-medium text-zinc-800 dark:text-zinc-200"
      >
        {what === 'renewal' ? (
          /* TODO(alec): confirm this wording. */
          <>Confirming your renewal. You don&apos;t need to pay again.</>
        ) : (
          <>Confirming your upgrade. You don&apos;t need to pay again.</>
        )}
      </p>
      {checking ? (
        <>
          <p className="mt-2 text-xs text-zinc-600 dark:text-zinc-400">
            This checks again automatically every few seconds.
          </p>
          <PendingRefresh attempt={attempt} keepParams={{ [param]: value }} />
        </>
      ) : (
        <p className="mt-2 text-xs text-zinc-600 dark:text-zinc-400">
          It can take a minute to show here.{' '}
          <Link
            href={`/access/seats/${token}?${param}=${encodeURIComponent(
              value
            )}`}
            className={linkClass}
          >
            Refresh the page
          </Link>{' '}
          to check once more, or{' '}
          <Link href="/contact" className={linkClass}>
            get in touch
          </Link>{' '}
          and I will sort it by hand.
          {what === 'renewal' && (
            <>
              {' '}
              {/* TODO(alec): confirm this wording. */}
              If you did not finish paying,{' '}
              <Link href={`/access/seats/${token}`} className={linkClass}>
                open your license page
              </Link>{' '}
              to renew.
            </>
          )}
        </p>
      )}
    </div>
  )
}

/* The reason shown in place of the add form once updates have ended. */
// TODO(alec): confirm this wording.
const ADD_LOCKED_REASON = 'Updates have ended. Renew to add developers.'

const termTextClass = 'text-sm text-zinc-700 dark:text-zinc-300'

/* The updates panel is the usage card's sibling: the same soft surface, the
   same label with a quiet icon, the same mono hints. The date is its figure,
   set the way the site sets numbers. Nothing here is teal but Renew. */
const termPanelClass = 'bg-[var(--amw-muted)] mt-8 rounded-2xl p-6'
const termLabelClass =
  'flex items-center gap-2 text-sm font-medium text-zinc-900 dark:text-zinc-50'
const termIconClass = 'size-4 shrink-0 text-[var(--amw-mut)]'
const termFigureClass =
  'amw-mono mt-2 block text-[1.75rem] font-medium leading-9 tabular-nums'
const termHintClass = 'amw-mono text-xs text-[var(--amw-mut)]'
const termRuleClass =
  'border-[var(--amw-line)] mt-4 border-t border-dashed pt-4'

/* Renewal is by hand when the kit row has nothing to charge, and for
   Enterprise. */
function GetInTouchToRenew() {
  return (
    <p className={termTextClass}>
      {/* TODO(alec): confirm this wording. */}
      <Link href="/contact" className={linkClass}>
        Get in touch to renew.
      </Link>
    </p>
  )
}

/* When updates end, what a renewal costs and what renewing does, in that
   order, with Renew under them, in a panel of their own. Dates are UTC dates,
   the same ones the emails use. When Renew opens is a hint under the date
   rather than a sentence, so the panel says each thing once. */
function TermNotice({ token, license, name, term, renewed, attempt }) {
  const until = formatTermDate(term.until)
  const nextUntil = formatTermDate(term.nextUntil)
  /* Only a real renewal price (`isRenewalPrice`, which `priceLabel` applies)
     is shown or sold: zero, negative or not a number is no price. */
  const price = priceLabel(term.price)
  const canRenew = term.canRenew && Boolean(price)
  /* `renewed` comes from the URL, and the checkout's return link is bookmarked
     and reopened later. A real renewal moves the end at least 12 months out, so
     "Renewed" is said only when the term is neither ended nor inside its renew
     window; otherwise the normal notice and Renew button show. "Confirming"
     stays, since a payment still on its way leaves the term ended or due. */
  const returnPhase = renewalReturn(term.until, renewed)
  const phase =
    returnPhase === 'done' && (term.ended || term.renewOpen)
      ? null
      : returnPhase

  if (phase === 'confirming') {
    return (
      <section className="mt-8" aria-label="Updates">
        <Confirming
          token={token}
          what="renewal"
          param="renewed"
          value={renewed}
          attempt={attempt}
        />
      </section>
    )
  }
  if (phase === 'done') {
    return (
      <section className="mt-8" aria-label="Updates">
        {/* TODO(alec): confirm this wording. */}
        <p
          role="status"
          className="text-sm font-medium text-zinc-800 dark:text-zinc-200"
        >{`Renewed. Updates now run until ${until}.`}</p>
      </section>
    )
  }

  const renewButton = (urgent) => (
    <RenewButton
      token={token}
      urgent={urgent}
      value={term.price}
      contentId={`${license.stack}-${license.tier}-renewal`}
      contentName={`${name} (renewal)`}
    >
      {/* TODO(alec): confirm this wording. */}
      {`Renew · ${price}`}
    </RenewButton>
  )

  /* What sits beside the time left: when Renew opens, that it has, or what
     renewing gives back. Only said where the owner can renew here, and the
     last two only when there is a button to press. */
  // TODO(alec): confirm this wording.
  const renewHint = !term.selfRenew
    ? null
    : canRenew
    ? term.ended
      ? 'renew to get updates back'
      : 'renewal is open'
    : term.ended || term.renewOpen
    ? null
    : `renew from ${formatTermDate(term.renewOpensOn)}`
  const left = term.ended ? null : term.left ?? null

  return (
    <section className={termPanelClass} aria-label="Updates">
      <p className="amw-eyebrow">{'// updates'}</p>
      {/* One heading for the label and the date, so it reads whole to
          someone moving by headings. TODO(alec): confirm this wording. */}
      <h2 className="mt-5">
        <span className={termLabelClass}>
          <CalendarCheck
            className={termIconClass}
            strokeWidth={1.5}
            aria-hidden="true"
          />
          {term.ended ? 'Updates ended on' : 'Updates until'}
        </span>{' '}
        <span
          className={`${termFigureClass} ${
            term.ended
              ? 'text-red-700 dark:text-red-400'
              : 'text-zinc-900 dark:text-zinc-50'
          }`}
        >
          <time dateTime={term.until}>{until}</time>
        </span>
      </h2>
      {(left || renewHint) && (
        <div className="mt-2 flex flex-wrap justify-between gap-x-4">
          {left && <p className={termHintClass}>{left}</p>}
          {renewHint && <p className={termHintClass}>{renewHint}</p>}
        </div>
      )}

      <div className={termRuleClass}>
        {!term.selfRenew ? (
          <GetInTouchToRenew />
        ) : term.ended ? (
          <>
            {canRenew && (
              <>
                {/* TODO(alec): confirm this wording. */}
                <p className={termTextClass}>
                  {`Renewing costs ${price} and gives 12 months of updates from the day you pay, to ${nextUntil}, and repository access back for everyone on this license.`}
                </p>
              </>
            )}
            <div className={canRenew ? 'mt-4' : undefined}>
              {canRenew ? renewButton(true) : <GetInTouchToRenew />}
            </div>
            {/* TODO(alec): confirm this wording. */}
            <p className={`mt-3 ${termTextClass}`}>
              Your code and your license key keep working either way.
            </p>
          </>
        ) : (
          <>
            {/* TODO(alec): confirm this wording. */}
            <p className={termTextClass}>
              {price
                ? `Renewing costs ${price} and adds 12 months, to ${nextUntil}.`
                : `Renewing adds 12 months, to ${nextUntil}.`}
            </p>
            {canRenew ? (
              <div className="mt-4">{renewButton(false)}</div>
            ) : (
              term.renewOpen && (
                <div className="mt-3">
                  <GetInTouchToRenew />
                </div>
              )
            )}
            {/* TODO(alec): confirm this wording. */}
            <p className={`mt-3 ${termTextClass}`}>
              Updates keep the kit working with every NetSuite release.
            </p>
          </>
        )}
      </div>
    </section>
  )
}

export function LicensePanel({
  token,
  license,
  product,
  limits,
  keyValue,
  action,
  upgrade,
  upgraded,
  term = null,
  renewed = null,
  attempt = 0,
  repo,
  refunded = false,
  sale,
}) {
  const returned = upgradeReturn(license?.tier, upgraded)
  /* A product row names the tier too. Enterprise and a license with no tier
     have none, so the kit's own name stands in. */
  const name = product?.name || kitName(license?.stack) || 'Your kit'
  const noLongerPaid = refunded && tierRank(license?.tier) < tierRank('pro')

  if (!license?.tier || noLongerPaid) {
    /* A new Enterprise license has no tier until its first payment lands. A
       buyer who has just paid for it must not be told it was refunded. */
    if (returned?.phase === 'confirming') {
      return (
        <>
          <Heading kicker="license">{name}</Heading>
          <div className="mt-4">
            <Confirming
              token={token}
              what="upgrade"
              param="upgraded"
              value={returned.target}
              attempt={attempt}
            />
          </div>
        </>
      )
    }
    /* A quote on a license with no tier is a license waiting to be paid for. */
    if (action?.kind === 'enterprise-quote') {
      return (
        <>
          <Heading kicker="Enterprise quote">{name}</Heading>
          <div className="mt-6">
            <EnterpriseQuote
              token={token}
              license={license}
              product={product}
              name={name}
            />
          </div>
        </>
      )
    }
    return (
      <>
        <Heading kicker="license">{name}</Heading>
        <p role="status" className="mt-4 text-zinc-600 dark:text-zinc-400">
          This license was refunded. If that is not what you expected,{' '}
          <Link href="/contact" className={linkClass}>
            get in touch
          </Link>
          .
        </p>
      </>
    )
  }

  const seats = listSeats(license.seatMembers)
  const tracksAccounts = limits.accounts != null
  /* The same source `licenseLimits` reads, so the key can never show where
     the accounts it sits beside are not counted. */
  const stack = license.stack ?? product?.stack
  const showsKey =
    license.tier !== 'lite' && stackTracksAccounts(stack) && tracksAccounts

  /* One action at most. A payment on its way hides the button entirely
     rather than disabling it, and so does a missing price: with no number to
     show there is nothing honest to offer. Only Pro pays the difference; the
     server refuses anyone else too. */
  let upgradeAction = null
  if (returned?.phase === 'confirming') {
    upgradeAction = (
      <Confirming
        token={token}
        what="upgrade"
        param="upgraded"
        value={returned.target}
        attempt={attempt}
      />
    )
  } else if (returned?.phase === 'done') {
    upgradeAction = (
      <>
        <p
          role="status"
          className="text-sm font-medium text-zinc-800 dark:text-zinc-200"
        >
          {`You're on ${TIER_LABEL[returned.target]}.`}
        </p>
        {sale && (
          <TrackPurchase
            eventId={sale.eventId}
            value={sale.value}
            currency={sale.currency}
            contentName={sale.contentName}
          />
        )}
      </>
    )
  } else if (
    action?.kind === 'enterprise-quote' &&
    license.tier !== 'enterprise'
  ) {
    upgradeAction = (
      <EnterpriseQuote
        token={token}
        license={license}
        product={product}
        name={name}
      />
    )
  } else if (action?.kind === 'enterprise-contact' && license.tier === 'team') {
    upgradeAction = (
      <Link href={enterpriseContactHref(license)} className="amw-cta">
        Talk to me about Enterprise
      </Link>
    )
  } else if (
    action?.kind === 'upgrade-team' &&
    license.tier === 'pro' &&
    upgrade &&
    !term?.ended
  ) {
    upgradeAction = (
      <div>
        <UpgradeButton
          token={token}
          target="team"
          urgent={action.urgent}
          value={upgrade.cost}
          contentId={upgrade.slug}
          contentName={upgrade.name}
        >
          {`Move to Team · $${upgrade.cost.toFixed(2)}`}
        </UpgradeButton>
        <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
          {`${
            showsKey ? 'Your code, repo and key' : 'Your code and repo'
          } stay the same. You get ${gains(upgrade)}.`}
        </p>
      </div>
    )
  }

  return (
    <>
      <Heading kicker={`${TIER_LABEL[license.tier] ?? license.tier} license`}>
        {name}
      </Heading>
      <p className="mt-4 text-zinc-600 dark:text-zinc-400">
        {tracksAccounts
          ? 'The developers, NetSuite accounts and key this license covers.'
          : 'The developers this license covers.'}
      </p>

      {term && (
        <TermNotice
          token={token}
          license={license}
          name={name}
          term={term}
          renewed={renewed}
          attempt={attempt}
        />
      )}

      <div className="mt-10">
        <SeatManager
          token={token}
          repo={repo ?? product?.githubRepo}
          initialSeats={{ used: seats, limit: limits.seats }}
          afterUsage={upgradeAction}
          addLockedReason={term?.ended ? ADD_LOCKED_REASON : null}
          focusAdd={returned?.phase === 'done'}
        >
          {tracksAccounts && (
            <AccountList
              token={token}
              accounts={(license.accounts ?? []).map((row) => ({
                accountId: row.accountId,
                status: row.status,
              }))}
              limit={limits.accounts}
            />
          )}
        </SeatManager>
      </div>

      {showsKey && (
        <section className="mt-10" aria-labelledby="license-key-heading">
          <h2
            id="license-key-heading"
            className="text-lg font-semibold text-zinc-900 dark:text-zinc-50"
          >
            Your license key
          </h2>
          {keyValue ? (
            <div className="mt-3">
              <p className="mb-3 text-sm text-zinc-600 dark:text-zinc-400">
                Copy it into your <code className="amw-mono">.env</code> as{' '}
                <code className="amw-mono">WAREKIT_LICENSE_KEY</code>, beside{' '}
                <code className="amw-mono">NS_ACCOUNT_ID</code>.
              </p>
              <LicenseKey keyValue={keyValue} />
            </div>
          ) : (
            <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
              Get in touch for your key.{' '}
              <Link href="/contact" className={linkClass}>
                Contact me
              </Link>
              .
            </p>
          )}
        </section>
      )}
    </>
  )
}
