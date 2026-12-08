import { TONE } from './DepositRiskReversal'
import { FreeEbook } from './free-ebook'
import { INTRO_CALL_MINUTES } from '@/lib/commerce/calLink'

/**
 * What the free intro call is, wrapped around its booking button wherever a
 * service's Cal.com link appears. Same layout and tones as
 * DepositRiskReversal, which it replaced when both calls became free
 * (owner decision 2026-11-13): the only deposit left is the Codebase
 * Diagnostic's, taken after the strategy call, so nothing here mentions one.
 * The free ebook box under the copy is what booking earns (FreeEbook).
 *
 * `minutes` is the length of the call this button books: 30 for the
 * consulting intro call (the default), 15 for the Build & support one. A
 * card passes `introCallMinutes(booking)` so the words match its button.
 */
export function IntroCallTerms({
  children,
  className = '',
  tone = 'default',
  minutes = INTRO_CALL_MINUTES,
}) {
  const t = TONE[tone] ?? TONE.default
  return (
    <div className={className}>
      <div
        role="note"
        aria-label="What the intro call is"
        className="border-(--amw-line) border-t pt-4"
      >
        <p className={`text-base font-medium tracking-tight ${t.lead}`}>
          Start with a free {minutes}-minute call.
        </p>
        <p className={`mt-2 text-sm leading-relaxed ${t.body}`}>
          A quick hello to see whether we’re a fit, before you pay for anything.
        </p>
        <FreeEbook tone={t} minutes={minutes} />
      </div>
      <div className="mt-4">{children}</div>
      <p className={`mt-2.5 text-center text-xs leading-relaxed ${t.fine}`}>
        Intro call · {minutes} min · free
      </p>
    </div>
  )
}
