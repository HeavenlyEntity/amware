import Link from 'next/link'

import {
  COMPANY,
  DocLink,
  EmailLink,
  GOVERNING_STATE,
  Section,
  Todo,
} from '@/components/legal/primitives'
import { UPGRADE_HREF } from '@/content/site/warekit'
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
   permissions are the ones that design and each kit's placeholder LICENSE
   file wrote down for the lawyer, so they render with a TODO until the
   lawyer's text replaces them. */

const YES = 'Yes'
const NO = 'No'

const ROWS = [
  ['Price', 'Free', 'One-time', 'One-time', 'Quoted'],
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
        <Todo>
          this license is a draft for a lawyer’s review. Each kit repository’s
          LICENSE file is still a placeholder and must carry the final text
          before a paid kit is sold.
        </Todo>
      </p>
      <p>
        This license sets out what you may do with the code of a WareKit kit. It
        is part of the{' '}
        <DocLink set={set} doc="terms">
          WareKit terms of service
        </DocLink>
        . By accepting a kit’s repository invitation, or by claiming a free Lite
        edition, you accept it. If you buy for a company, the company holds the
        license.
      </p>

      <Section id="summary" title="What each edition allows">
        <EditionTable />
        <p>
          The table shows each edition’s standard allowances. The developers and
          NetSuite accounts that apply to your purchase are the ones shown at
          checkout and on your license page.
        </p>
        <p>
          <Todo>
            confirm the permissions this table assumes: any number of products,
            client work within the account allowance, and Lite carrying the same
            permissions as the paid editions. Confirm Team’s NetSuite account
            allowance too; the figure here is the storefront’s fallback.
          </Todo>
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
            <strong>Developer</strong> means a person with access to a kit’s
            source code.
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
          A paid edition is charged once. The license covers the version of the
          kit you were given and any update you are given access to.{' '}
          <Todo>
            confirm the license does not expire, and how long updates are
            included.
          </Todo>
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
          built with the kit are deployed to. An account is an account: it can
          be yours or a client’s. A sandbox or Release Preview account shares
          its production account’s number and is not counted again. Lite does
          not count accounts.{' '}
          <Todo>
            confirm sandbox and Release Preview accounts not counting against
            the final license text.
          </Todo>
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
          A paid license comes with a license key. When you deploy with the key
          set, the kit’s deploy tooling sends our license service three things:
          the key, the ID of the NetSuite account you deployed to, and which kit
          it is. We use them only to count accounts against your license: we
          keep the account ID with the times it was first and last seen, and
          pass it to Creem, which records it against your key. The{' '}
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
          cover it, move from Pro to Team and{' '}
          <Link href={UPGRADE_HREF}>pay only the difference</Link>, or email{' '}
          <EmailLink /> about Enterprise.
        </p>
      </Section>

      <Section id="third-party" title="Other people’s code">
        <p>
          A kit depends on open-source packages. Each keeps its own license, and
          that license, not this one, governs that package. Oracle’s SuiteCloud
          CLI is not part of a kit: you install it yourself under Oracle’s own
          terms.
        </p>
      </Section>

      <Section id="updates" title="Updates and support">
        <p>
          <Todo>
            state what updates and support each edition includes, for how long,
            and the response time promised.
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
          The license ends when a refund leaves no paid purchase on it, as the{' '}
          <DocLink set={set} doc="refund">
            refund policy
          </DocLink>{' '}
          describes, or if you break this license and do not put it right after
          we tell you. When it ends we may remove the repository access it
          created.{' '}
          <Todo>
            decide what happens to products already deployed when a license
            ends, and how long a buyer has to put a breach right.
          </Todo>
        </p>
      </Section>

      <Section id="warranty" title="No warranty">
        <p>
          A kit is provided as is. The disclaimers and the limit on liability in
          the{' '}
          <DocLink set={set} doc="terms">
            terms of service
          </DocLink>{' '}
          apply to it, and the refund policy covers a kit that does not work as
          described. This license is governed by the laws of the State of{' '}
          {GOVERNING_STATE}, as the terms set out.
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
