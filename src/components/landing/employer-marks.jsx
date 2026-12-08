import Image from 'next/image'
import { cn } from '@/lib/utils'
import EdenKodeMark from '@/components/brand/edenkode-mark'
import schwab from '@/images/logos/charles-schwab-wordmark-white.svg'
import honeywell from '@/images/logos/honeywell-wordmark.svg'
import bannerHealth from '@/images/logos/banner-health-wordmark.svg'
import newgen from '@/images/logos/newgen-wordmark.svg'
import edenkodeWord from '@/images/logos/edenkode-wordmark-white.png'
import oracle from '@/images/logos/oracle-wordmark.svg'
import shopifyPartners from '@/images/logos/shopify-partners-wordmark-white.png'

/* Where Alec has shipped, as wordmarks in one row. Every mark is flattened
   to the theme's ink (black on light, white on dark) so seven different
   brand palettes read as one quiet strip. The row wraps, centred, until
   there is room for all seven on one line (`xl`). The two that are single-colour
   wordmarks in a brand red return to it on hover.

   The Schwab and EdenKode marks are the companies' own letterforms set on
   one line: neither publishes a horizontal wordmark (Schwab's logo is the
   square, EdenKode's lockup is stacked). Oracle is here for the merged
   SuiteCloud SDK contribution, not as an employer, and says so. Its
   caption sits under the wordmark so seven marks fit one line. The
   Shopify Partners lockup is the one Kingdom Kode, the agency, shows on
   its own site. Banner
   Health is where the work was done: the resume lists that role as IT
   Analyst, Intersys Inc., at Banner Health. */

const ink = 'brightness-0 dark:invert'
const item =
  'group/mark inline-flex shrink-0 items-center gap-3 opacity-70 transition duration-300 hover:-translate-y-0.5 hover:opacity-100 motion-reduce:transform-none'

export function EmployerMarks({ className = '' }) {
  return (
    <ul
      className={`flex flex-wrap items-center justify-center gap-x-8 gap-y-6 xl:flex-nowrap xl:justify-between xl:gap-x-4 ${className}`}
    >
      <li className={item}>
        <Image
          src={schwab}
          alt="Charles Schwab"
          className={`h-5 w-auto xl:h-[18px] ${ink}`}
          unoptimized
        />
      </li>
      <li className={item}>
        <Image
          src={honeywell}
          alt="Honeywell"
          className={`h-4 w-auto ${ink} group-hover/mark:filter-none transition`}
          unoptimized
        />
      </li>
      <li className={item}>
        <Image
          src={bannerHealth}
          alt="Banner Health"
          className={`h-5 w-auto xl:h-4 ${ink} group-hover/mark:filter-none transition`}
          unoptimized
        />
      </li>
      <li className={item}>
        <Image
          src={newgen}
          alt="NewGen Business Solutions"
          className={`h-9 w-auto ${ink}`}
          unoptimized
        />
      </li>
      <li
        className={`${item} text-zinc-950 dark:text-white`}
        role="img"
        aria-label="EdenKode"
      >
        <EdenKodeMark className="h-7 w-auto" />
        <span aria-hidden="true" className="h-6 w-px bg-current opacity-30" />
        <Image
          src={edenkodeWord}
          alt=""
          className={`h-3 w-auto ${ink}`}
          unoptimized
        />
      </li>
      <li className={cn(item, 'flex-col gap-1.5')}>
        <Image
          src={oracle}
          alt="Oracle"
          className={`h-3 w-auto ${ink} group-hover/mark:filter-none transition`}
          unoptimized
        />
        <span className="amw-mono whitespace-nowrap text-[10px] uppercase tracking-[0.1em] text-zinc-600 dark:text-zinc-400">
          SuiteCloud SDK contributor
        </span>
      </li>
      <li className={item}>
        <Image
          src={shopifyPartners}
          alt="Shopify Partners"
          className={`h-5 w-auto xl:h-[18px] ${ink}`}
          unoptimized
        />
      </li>
    </ul>
  )
}
