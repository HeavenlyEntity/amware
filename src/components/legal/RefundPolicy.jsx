import Link from 'next/link'

import {
  DocLink,
  EmailLink,
  Section,
  Todo,
} from '@/components/legal/primitives'
import { legalHref } from '@/content/legal/sets'
import { UPDATE_MONTHS, UPGRADE_PRICE } from '@/content/legal/warekit-terms'

/* The legal-templates library has no refund template, so these are drafted
   from the refund promises the site already makes and the owner's decisions:
   REFUND_NOTE in content/site/warekit.js for kits before the invite is
   accepted, no refund once the buyer has repository access (2026-12-10), and
   guides final once delivered (2026-11-15). Services keep the line under
   every deposit
   in components/commerce/DepositRiskReversal.jsx and the deposit FAQ in
   components/landing/pricing.jsx.

   For kits the owner chose "no exception" on 2026-12-10. That replaced the
   2026-11-15 rule that refunded a kit which did not work as described, and
   the kit LICENSE no longer mentions it. Do not bring that exception back.

   The kit and guide policies follow the shape of MUI's store refund policy:
   say plainly that a digital good cannot be returned, then list what is
   refunded and what is not. The words and the rules are ours.

   The kit policy also says what a refund does to a license since the
   renewals work (docs/warekit-renewals.md): a refund that leaves nothing
   paid ends the license and its repository access, a refunded renewal takes
   its 12 months back, and an upgrade never moves the end date. Whether a
   renewal can be refunded at all is not decided, so that is a TODO and the
   page promises nothing either way. What a buyer must do when a license
   ends is the license's rule, so this page points there. */

function WareKitRefunds() {
  return (
    <>
      <Section id="before-invite" title="Before you accept the invite">
        <p>
          <strong>
            Full refund within 14 days if you haven’t accepted the GitHub
            invite.
          </strong>{' '}
          The 14 days run from the date of purchase. You do not have to give a
          reason.
        </p>
      </Section>

      <Section id="after-invite" title="After you accept the invite">
        <p>
          A kit is source code. Once you, or a developer you added, accept a
          repository invitation, you have access to the code and can clone it.
          It has been delivered and cannot be returned, so from then on the sale
          is final and we do not give a refund. Apart from a refund the law
          requires, there is no exception.
        </p>
        <p>
          That holds if the kit does not do what you expected. If something in
          the kit does not work the way its documentation says, raise it through
          support, which the{' '}
          <Link href={`${legalHref('warekit', 'license')}#support`}>
            license
          </Link>{' '}
          describes. It is not a reason for a refund.
        </p>
      </Section>

      <Section id="not-refunded" title="What is not refunded">
        <p>
          Once the invite is accepted, we do not refund a kit for any reason,
          including because:
        </p>
        <ul>
          <li>you changed your mind;</li>
          <li>you bought it by mistake;</li>
          <li>
            you found you do not have the NetSuite or React experience the kit
            expects; or
          </li>
          <li>the kit does not work the way you expected.</li>
        </ul>
        <p>
          Nor do we refund a kit more than 14 days after purchase. Free Lite
          editions cost nothing, so there is nothing to refund.
        </p>
      </Section>

      <Section id="renewals" title="Renewals">
        <p>
          The rules above are for buying a kit. A renewal is a separate, later
          payment for another {UPDATE_MONTHS} months of updates.{' '}
          <Todo>
            say whether a renewal can be refunded, and on what terms. The
            storefront’s refund note carries the same open question.
          </Todo>
        </p>
      </Section>

      <Section id="request" title="How to ask for a refund">
        <p>
          Email <EmailLink /> from the address you used at checkout, with your
          order reference. Refunds are paid through the processor that took the
          payment (Creem, or Whop for earlier purchases) to the original payment
          method. <Todo>state how long a refund takes to reach the buyer.</Todo>
        </p>
      </Section>

      <Section id="after" title="What a refund changes">
        <p>
          When a payment is refunded, under this policy or after a payment
          dispute:
        </p>
        <ul>
          <li>
            A refund that leaves no paid purchase on your{' '}
            <Link href={legalHref('warekit', 'license')}>license</Link> ends it,
            and its key stops being valid. When a license ends you must stop
            using the kit and delete your copies of its source, as the license
            sets out under{' '}
            <Link href={`${legalHref('warekit', 'license')}#ending`}>
              When the license ends
            </Link>
            .
          </li>
          <li>
            The repository access the refunded license created ends with it,
            including access for developers you added, unless another paid
            license whose updates are current still covers them.
          </li>
          <li>
            Otherwise the license moves back down to what is still paid for. A
            license that began as a free Lite claim returns to Lite.
          </li>
          <li>A partial refund leaves your edition as it is.</li>
          <li>
            If a renewal is ever refunded, the {UPDATE_MONTHS} months it added
            are taken back and nothing else changes. If that puts the date your
            updates run to in the past, updates and repository access end, as
            the <Link href={legalHref('warekit', 'license')}>license</Link>{' '}
            describes.
          </li>
        </ul>
      </Section>

      <Section id="upgrades" title="Upgrades">
        <p>
          An upgrade from Pro to Team costs {UPGRADE_PRICE}, the difference
          between the two editions, and does not change the date your updates
          run to. If you are refunded for an upgrade, your license returns to
          Pro and that date stays as it was.{' '}
          <Todo>
            say whether an upgrade can be refunded at all. A buyer who upgrades
            already has repository access, so the rule above may make an upgrade
            final.
          </Todo>
        </p>
      </Section>
    </>
  )
}

function ServicesRefunds() {
  return (
    <>
      <Section id="deposits" title="Deposits">
        <p>
          <strong>The calls are free.</strong> The 15-minute intro call and the
          45-minute strategy call cost nothing, so there is nothing to refund.
        </p>
        <p>
          <strong>Codebase Diagnostic.</strong> Its deposit is fully refunded if
          we can’t help.{' '}
          <Todo>
            confirm who decides “can’t help” and by when (for example, within a
            set number of days of the deposit), and whether any of the deposit
            is kept once the diagnostic work has started.
          </Todo>
        </p>
        <p>
          <strong>Reserving a start.</strong> Where a service is reserved with a
          deposit instead, the deposit is credited in full to month one, or
          returned before work begins.{' '}
          <Todo>
            confirm when a reservation deposit is returned rather than credited,
            and what happens if the start is never scheduled.
          </Todo>
        </p>
      </Section>

      <Section id="request" title="How to ask for a refund">
        <p>
          Email <EmailLink /> from the address you paid with, with your deposit
          or order reference. Refunds are paid through the processor that took
          the payment (Whop, Cal.com’s booking payment, or Creem) to the
          original payment method.{' '}
          <Todo>state how long a refund takes to reach the client.</Todo>
        </p>
      </Section>

      <Section id="engagements" title="Monthly fees and fixed-price packages">
        <p>
          Refunds for monthly fees, fixed-price packages and work already
          delivered follow the written agreement for the engagement.{' '}
          <Todo>
            set the refund and cancellation terms for monthly fees and
            fixed-price packages (notice period, unused time, work in progress).
          </Todo>{' '}
          <Todo>
            the Creem webhook handles subscriptions; if retainers renew
            automatically, state the billing cycle, how to cancel and when a
            cancellation takes effect.
          </Todo>
        </p>
      </Section>
    </>
  )
}

function ProductRefunds() {
  return (
    <>
      <Section id="final" title="Sales are final once delivered">
        <p>
          A guide is a digital file. Once Creem has delivered it to your email
          address it cannot be returned, so the sale is final. Free products
          cost nothing, so there is nothing to refund.
        </p>
      </Section>

      <Section id="refunded" title="When we refund">
        <ul>
          <li>
            <strong>The file is broken.</strong> It does not open, it is
            incomplete, or it is not the product you bought.
          </li>
          <li>
            <strong>The product is not as described.</strong> It is materially
            different from what its product page said it was.
          </li>
          <li>
            <strong>The law requires it.</strong> Where the law where you live
            gives you a right to a refund, you have it.
          </li>
        </ul>
        <p>Tell us which of these applies and we refund you in full.</p>
      </Section>

      <Section id="not-refunded" title="What is not refunded">
        <p>Once a product is delivered, we do not refund it because:</p>
        <ul>
          <li>you changed your mind;</li>
          <li>you bought it by mistake; or</li>
          <li>
            it was not what you hoped for, where its product page described it
            accurately.
          </li>
        </ul>
      </Section>

      <Section id="request" title="How to ask for a refund">
        <p>
          Email <EmailLink /> from the address the product was delivered to,
          with your order reference. Refunds are paid through Creem to the
          original payment method.{' '}
          <Todo>state how long a refund takes to reach the buyer.</Todo>
        </p>
      </Section>

      <Section id="after" title="After a refund">
        <p>
          A refunded product is no longer licensed to you. Please delete any
          copies you downloaded.
        </p>
      </Section>
    </>
  )
}

const REFUNDS = {
  warekit: WareKitRefunds,
  services: ServicesRefunds,
  products: ProductRefunds,
}

export function RefundPolicy({ set }) {
  const Refunds = REFUNDS[set.key]
  return (
    <>
      <p>
        <Todo>
          the legal-templates library has no refund template. This policy is
          drafted from the refund terms already on the site; have it reviewed
          before relying on it.
        </Todo>
      </p>
      <p>
        This policy explains when you can get your money back for {set.offering}{' '}
        bought from us. It is part of the{' '}
        <DocLink set={set} doc="terms">
          {set.name} terms of service
        </DocLink>
        . Nothing in it limits a right to a refund that the law gives you.
      </p>

      <Refunds />

      <Section id="chargebacks" title="Disputes and chargebacks">
        <p>
          If something has gone wrong, please contact us before opening a
          dispute with your bank or card issuer, so we can put it right. We
          review every disputed payment. If a dispute ends with your payment
          returned to you, it is treated as a refund under this policy.{' '}
          <Todo>confirm how disputes are handled for each processor.</Todo>
        </p>
      </Section>

      <Section id="contact" title="Questions">
        <p>
          Email <EmailLink /> with any question about a payment or refund.
        </p>
      </Section>
    </>
  )
}
