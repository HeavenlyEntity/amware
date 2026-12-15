import Link from 'next/link'

import {
  COMPANY,
  DocLink,
  EmailLink,
  GOVERNING_STATE,
  Section,
  Todo,
  VENUE,
} from '@/components/legal/primitives'
import {
  CURE_DAYS,
  RENEWAL_PRICE,
  RENEW_OPENS_DAYS,
  SECURITY_EMAIL,
  SUPPORT_REPLY_DAYS,
  UPDATE_MONTHS,
  UPGRADE_PRICE,
} from '@/content/legal/warekit-terms'
import {
  UPDATES_NO_END,
  UPGRADE_HREF,
  updatesTerm,
} from '@/content/site/warekit'
import {
  TIER_ACCOUNTS,
  TIER_SEATS,
  accountsLabel,
  developersLabel,
} from '@/lib/commerce/kitEditions'

/* The WareKit license: what a buyer may do with a kit's code. It follows the
   shape MUI uses for MUI X and its store templates (a table of what each
   plan allows, a rule for counting seats, "you can" and "you cannot" lists,
   a license key that reports and never blocks), in our own words and with
   our own facts.

   Every fact is one the repo already holds. The developer and account
   limits are kitEditions.js's, the same numbers the storefront shows. The
   account rules, the report and the over-limit behavior are the
   2026-10-31 licensing design's and lib/commerce/licenseReport.js's. The
   permissions are the ones each kit's LICENSE file states.

   The 12 months of updates, the yearly renewal and the end of repository
   access are the owner's decisions of 2026-11-23, as built in
   lib/commerce/licenseTerm.js and described in docs/warekit-renewals.md.
   The numbers come from content/legal/warekit-terms.js, which the terms and
   the refund policy read too. Each kit repository's LICENSE file says the
   same in plain text: change one, change the other.

   On 2026-12-10 the owner settled the points the LICENSE had left open and
   chose to launch on that text without a lawyer's review, so this page no
   longer carries a draft notice. His answers, stated here as the LICENSE
   states them: sandbox and Release Preview accounts are not counted; Pro and
   Team get the same support, a first answer aimed at within 2 business days;
   30 days to put a breach right; after a license ends nothing more may be
   built or deployed, and an installed product may keep running; the general
   provisions are the terms' own; security reports go to SECURITY_EMAIL.

   Still open, each with a TODO: whether the renewal price can change for a
   license already sold, which text controls if this page and a kit's LICENSE
   file ever differ, and whether the security address receives mail. */

const YES = 'Yes'
const NO = 'No'

const ROWS = [
  ['Price', 'Free', 'One-time', 'One-time', 'Quoted'],
  [
    'Updates',
    UPDATES_NO_END,
    updatesTerm(RENEWAL_PRICE.pro),
    updatesTerm(RENEWAL_PRICE.team),
    'Set per deal',
  ],
  [
    'Developers',
    developersLabel(TIER_SEATS.lite),
    developersLabel(TIER_SEATS.pro),
    developersLabel(TIER_SEATS.team),
    'Set per deal',
  ],
  [
    'NetSuite accounts',
    'Not counted',
    accountsLabel(TIER_ACCOUNTS.pro),
    accountsLabel(TIER_ACCOUNTS.team),
    'Set per deal',
  ],
  [
    'Products you build with it',
    'Any number',
    'Any number',
    'Any number',
    'Any number',
  ],
  ['Work for clients, in their NetSuite accounts', YES, YES, YES, YES],
  ['Charge for what you build', YES, YES, YES, YES],
  ['Share or resell the kit’s source', NO, NO, NO, NO],
  ['Build a competing starter or template', NO, NO, NO, NO],
]

function EditionTable() {
  return (
    <div className="not-prose overflow-x-auto">
      <table className="w-full min-w-[640px] border-collapse text-left text-sm text-zinc-700 dark:text-zinc-300">
        <caption className="sr-only">What each WareKit edition allows</caption>
        <thead>
          <tr className="border-b border-zinc-300 dark:border-zinc-700">
            <th scope="col" className="py-2 pr-4">
              <span className="sr-only">Allowance</span>
            </th>
            {['Lite', 'Pro', 'Team', 'Enterprise'].map((edition) => (
              <th
                key={edition}
                scope="col"
                className="py-2 pr-4 font-semibold text-zinc-900 dark:text-zinc-100"
              >
                {edition}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ROWS.map(([label, ...cells]) => (
            <tr
              key={label}
              className="border-b border-zinc-200 align-top dark:border-zinc-800"
            >
              <th
                scope="row"
                className="py-2 pr-4 font-medium text-zinc-900 dark:text-zinc-100"
              >
                {label}
              </th>
              {cells.map((cell, index) => (
                <td key={index} className="py-2 pr-4">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function KitLicense({ set }) {
  return (
    <>
      <p>
        This license sets out what you may do with the code of a WareKit kit. It
        is part of the{' '}
        <DocLink set={set} doc="terms">
          WareKit terms of service
        </DocLink>
        . By accepting a kit’s repository invitation, or by claiming a free Lite
        edition, you accept it. If you buy or claim a kit for a company, the
        company holds the license.
      </p>
      <p>
        Each kit’s repository carries this license in plain text as its LICENSE
        file.{' '}
        <Todo>
          say which text controls if this page and a kit’s LICENSE file ever
          differ.
        </Todo>
      </p>

      <Section id="summary" title="What each edition allows">
        <EditionTable />
        <p>
          The table shows each edition’s standard allowances. The developers and
          NetSuite accounts that apply to your purchase are the ones shown at
          checkout and on your license page.
        </p>
      </Section>

      <Section id="definitions" title="Words used here">
        <ul>
          <li>
            <strong>Kit</strong> means the source code, documentation and
            tooling in a WareKit repository, and any update to it you are given
            access to.
          </li>
          <li>
            <strong>You</strong> means the one person or one legal entity that
            holds the license.
          </li>
          <li>
            <strong>Edition</strong> means the plan you hold: Lite, Pro, Team or
            Enterprise. Pro, Team and Enterprise are the same code. They differ
            only in how many developers and how many NetSuite accounts the
            license covers.
          </li>
          <li>
            <strong>Developer</strong> means a person with access to a kit’s
            source code. A contractor or agency working on your product is a
            developer.
          </li>
          <li>
            <strong>NetSuite account</strong> means one Oracle NetSuite account,
            identified by its account ID.
          </li>
          <li>
            <strong>Product</strong> means the app or SuiteApp you build with a
            kit.
          </li>
        </ul>
      </Section>

      <Section id="grant" title="What you get">
        <p>
          Once you have paid for your edition, or claimed a free one, {COMPANY}{' '}
          grants you a non-exclusive, non-transferable license to use, copy and
          change the kit’s code to build your own products, within your
          edition’s developer and NetSuite account allowances.
        </p>
        <p>
          A paid edition is charged once, at purchase. A renewal is optional and
          is charged only when you choose to buy one. The license covers the
          version of the kit you were given and any update you are given access
          to.
        </p>
      </Section>

      <Section id="updates" title="Updates, renewal and repository access">
        <p>
          <strong>{UPDATE_MONTHS} months of updates.</strong> A paid Pro or Team
          edition includes the updates released to the kit during the{' '}
          {UPDATE_MONTHS} months after the date of purchase. While your updates
          are current, the developers on your license have access to the kit’s
          private repository. Your license page shows the date your updates run
          to.
        </p>
        <p>
          <strong>When the {UPDATE_MONTHS} months end.</strong> If the license
          has not been renewed, updates and repository access end on that date,
          for you and for every developer on the license. There is no grace
          period.
        </p>
        <p>
          <strong>Renewing.</strong> A renewal buys another {UPDATE_MONTHS}{' '}
          months and costs {RENEWAL_PRICE.pro} for Pro and {RENEWAL_PRICE.team}{' '}
          for Team. You renew by hand from your license page, from{' '}
          {RENEW_OPENS_DAYS} days before your end date and at any time after it.
          Nothing renews by itself and nothing is charged automatically. The
          price is shown on your license page before you pay.{' '}
          <Todo>
            say whether the renewal price can change for a license already sold,
            and with how much notice.
          </Todo>
        </p>
        <p>
          <strong>Early and late.</strong> If you renew on or before your end
          date, the {UPDATE_MONTHS} months are added to that date, so you lose
          nothing by renewing early. If you renew after it, the {UPDATE_MONTHS}{' '}
          months run from the day you pay, and the developers on your license
          are invited to the repository again.
        </p>
        <p>
          <strong>While updates have ended.</strong> You cannot add a developer
          to the license or move from Pro to Team until you renew. You can still
          remove a developer.
        </p>
        <p>
          <strong>What does not end when updates end.</strong> A kit never
          checks a license, so the code you have and the products you built with
          it keep working, and your license key is still accepted when a deploy
          reports an account. The license to use the versions of the kit you
          were given does not expire when updates end.
        </p>
        <p>
          <strong>Lite and Enterprise.</strong> The free Lite edition has no end
          date. An Enterprise license’s update period and renewal are set per
          deal.
        </p>
      </Section>

      <Section id="developers" title="Counting developers">
        <p>
          Each developer needs a seat. A seat is the GitHub account invited to
          the kit’s private repository. Pro covers{' '}
          {developersLabel(TIER_SEATS.pro)} and Team covers{' '}
          {developersLabel(TIER_SEATS.team)}. On Team you add and remove
          developers from your license page, and removing one frees the seat.
        </p>
        <p>
          The people who use a product you build are not developers and need no
          seat. More developers than Team allows is an Enterprise license,
          quoted per deal.
        </p>
      </Section>

      <Section id="accounts" title="Counting NetSuite accounts">
        <p>
          A paid license covers a set number of NetSuite accounts that products
          built with the kit are deployed to. Pro covers{' '}
          {accountsLabel(TIER_ACCOUNTS.pro)} and Team covers{' '}
          {accountsLabel(TIER_ACCOUNTS.team)}. An account is an account: it can
          be yours or a client’s, and a client’s account counts against your
          allowance like any other. A sandbox or Release Preview account shares
          its production account’s number and is not counted again. Lite does
          not count accounts.
        </p>
      </Section>

      <Section id="can" title="You can">
        <ul>
          <li>Build any number of products with the kit.</li>
          <li>
            Change the kit’s code and combine it with your own. The code you
            write is yours.
          </li>
          <li>
            Deploy a product you build into a client’s NetSuite account, within
            your account allowance, and charge for your work.
          </li>
          <li>
            Sell or license the products you build to the people who use them.
          </li>
        </ul>
      </Section>

      <Section id="cannot" title="You cannot">
        <ul>
          <li>
            Share, publish, resell, sublicense or give away the kit’s source,
            changed or not, except as the part of a product that the product
            needs to run.
          </li>
          <li>Put the kit’s source, changed or not, in a public repository.</li>
          <li>
            Hand a client the kit’s repository or source as a starter of their
            own. A client who wants the source needs their own license.
          </li>
          <li>
            Use the kit to make something that competes with it: a boilerplate,
            starter kit, template, generator or similar tool for developers.
          </li>
          <li>Give more people access to the source than you have seats.</li>
          <li>Remove a copyright or license notice from the kit’s code.</li>
        </ul>
      </Section>

      <Section id="reporting" title="License key and account reporting">
        <p>
          A paid license comes with a license key. When you deploy or release
          with the key set, the kit’s tooling sends our license service three
          things: the key, the ID of the NetSuite account you deployed to, and
          which kit it is. We use them only to count accounts against your
          license: we keep the account ID with the times it was first and last
          seen, and pass it to Creem, which records it against your key. The{' '}
          <DocLink set={set} doc="privacy">
            privacy policy
          </DocLink>{' '}
          covers how that data is kept.
        </p>
        <p>
          The report runs after a deploy. Your app never checks a license, and
          nothing stops working if you go over a limit. Holding a key is not by
          itself permission to use a kit: your rights are the ones in this
          license.
        </p>
      </Section>

      <Section id="over-limit" title="Going over a limit">
        <p>
          Nothing is blocked. If a deploy reports an account past your
          allowance, the deploy prints one line saying so, the license owner is
          emailed once for each account that goes over, and the account is
          marked on the license page. An account added by mistake can be removed
          there.
        </p>
        <p>
          An account past your allowance is not covered by your license. To
          cover it, <Link href={UPGRADE_HREF}>move from Pro to Team</Link> for{' '}
          {UPGRADE_PRICE}, the difference between the two editions, or email{' '}
          <EmailLink /> about Enterprise. Moving to Team does not change the
          date your updates run to.
        </p>
      </Section>

      <Section id="third-party" title="Other people’s code">
        <p>
          A kit depends on open-source packages. Each keeps its own license, and
          that license, not this one, governs that package. Oracle’s SuiteCloud
          CLI is not part of a kit: you install it yourself under Oracle’s own
          terms. The WareKit command-line tool (the “warekit” package) is
          separate software under its own license.
        </p>
      </Section>

      <Section id="support" title="Support">
        <p>
          Support for a paid edition comes through issues on the kit’s private
          repository, so it ends when repository access ends and comes back when
          you renew. The SUPPORT.md file in the repository says how to ask.
        </p>
        <p>
          Support covers the kit as shipped and its documented behavior. It does
          not cover your own SuiteScript, your account’s configuration or
          NetSuite itself.
        </p>
        <p>
          Pro and Team get the same support: we aim to give a first answer to an
          issue within {SUPPORT_REPLY_DAYS} business days (Monday to Friday,
          Arizona time). That is a target for a first answer, not a promise of a
          fix. The free Lite edition has community support, with no promised
          time.
        </p>
        <p>
          Report a security problem privately, by email to{' '}
          <a href={`mailto:${SECURITY_EMAIL}`}>{SECURITY_EMAIL}</a>, not in an
          issue.{' '}
          <Todo>
            confirm this address receives mail before a paid kit is sold.
          </Todo>
        </p>
      </Section>

      <Section id="ownership" title="Ownership">
        <p>
          The kit belongs to {COMPANY}. This license lets you use it and does
          not transfer ownership of it. All rights this license does not grant
          are reserved.
        </p>
      </Section>

      <Section id="ending" title="When the license ends">
        <p>
          What happens when your updates end is covered in{' '}
          <a href="#updates">Updates, renewal and repository access</a> above.
          The end of your updates does not end the license.
        </p>
        <p>
          The license ends when a refund leaves no paid purchase on it, as the{' '}
          <DocLink set={set} doc="refund">
            refund policy
          </DocLink>{' '}
          describes, or if you break this license and do not put it right within{' '}
          {CURE_DAYS} days after we email the license owner about it. A refund
          that ends the license ends the repository access it created. If the
          license ends because it was broken, we may remove that access.
        </p>
        <p>
          When the license ends you must stop using the kit. You may no longer
          build, change or deploy anything with it, and you must delete your
          copies of its source, other than what a product already deployed needs
          to keep running. A product you deployed into a NetSuite account before
          the license ended may keep running there as it is.
        </p>
      </Section>

      <Section id="warranty" title="No warranty">
        <p>
          A kit is provided as is, without warranty of any kind. The disclaimers
          and the limit on liability in the{' '}
          <DocLink set={set} doc="terms">
            terms of service
          </DocLink>{' '}
          apply to it. This license is governed by the laws of the State of{' '}
          {GOVERNING_STATE}, and any dispute about it is heard in the state or
          federal courts located in {VENUE}, as the terms set out.
        </p>
      </Section>

      <Section id="general" title="General">
        <p>
          The general provisions of the{' '}
          <DocLink set={set} doc="terms">
            terms of service
          </DocLink>{' '}
          apply to this license.
        </p>
        <p>
          This license gives you no right to use the WareKit or AMWARE names or
          logos, except to say truthfully that a product was built with WareKit.
        </p>
      </Section>

      <Section id="contact" title="Questions">
        <p>
          Email <EmailLink /> with any question about what your license allows.
        </p>
      </Section>
    </>
  )
}
