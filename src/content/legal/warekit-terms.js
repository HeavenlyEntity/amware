import { RENEW_WINDOW_DAYS, TERM_MONTHS } from '@/lib/commerce/licenseTerm'

/* The WareKit facts that the terms, the license and the refund policy all
   repeat, kept in one place so the three pages cannot drift apart.

   The term and the renew window are the code's own numbers
   (lib/commerce/licenseTerm.js), so a change there changes the pages.

   The prices are not. The site charges what each kit's product row and its
   Creem product say, and no code holds a price. These are the prices the
   owner decided on 2026-11-23 (renewal) and the difference between the two
   paid editions (upgrade), written here because a legal page has to name
   them. If a product row's renewal price or the upgrade product's price
   changes, change it here in the same commit.

   The kit repositories' LICENSE file and docs/warekit-renewals.md state the
   same term. Keep all three saying the same thing. */

const usd = (amount) => `$${amount.toFixed(2)}`

export const UPDATE_MONTHS = TERM_MONTHS
export const RENEW_OPENS_DAYS = RENEW_WINDOW_DAYS

/* One year of updates, bought by hand from the license page. */
export const RENEWAL_PRICE = { pro: usd(199), team: usd(399) }

/* Pro to Team. It does not move the date updates run to. */
export const UPGRADE_PRICE = usd(500)

/* The owner's answers of 2026-12-10, which settled the kit LICENSE. The
   license page and the terms state them; each kit's LICENSE and SUPPORT.md
   say the same. */

/* Pro and Team alike: a target for a first answer, not a promised fix. */
export const SUPPORT_REPLY_DAYS = 2

/* How long a buyer has to put a breach right after we email them. */
export const CURE_DAYS = 30

/* Where a security problem is reported. Nobody has checked that this address
   receives mail, so the license page shows a TODO beside it. */
export const SECURITY_EMAIL = 'security@amware.dev'
