import crown from '@/images/logos/amware-crown-mark.webp'

/* Next hands back an object with `src`; a plain bundler hands back the URL. */
const CROWN_SRC = typeof crown === 'string' ? crown : crown.src

/* The crown's width on the small document covers (guides, courses hero),
   beside the 8px AMWARE label. One number so the two cover sets stay alike. */
export const COVER_CROWN_WIDTH = 20

/* The AMWARE crown logo at small sizes, painted in the current text colour so
   it sits on dark covers, light covers and the teal tile alike. The logo file
   is the shape (a mask); the colour comes from `color` on the caller.
   Always decorative: the brand name is in the text beside it.
   Styles: `.amw-crown-mark` in styles/globals.css. */
export function AmwareCrownMark({ width = 14, className = '' }) {
  return (
    <span
      aria-hidden="true"
      className={`amw-crown-mark ${className}`.trim()}
      style={{ width, '--amw-crown-src': `url(${CROWN_SRC})` }}
    />
  )
}
