'use client'

import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { cn } from '@/lib/utils'

/* Aceternity UI's "Logo Cloud With Swap Animation", fed with this site's
   own marks. The motion is the source's, unchanged: every `interval` ms the
   visible set slides out to the left and the next slides in from the right,
   each tile blurred while it moves and 50ms behind the one before it.

   What differs from the source, and why:
   - `logos` is a prop of `{ title, node }`, not a hard-coded list of image
     URLs. Several marks here are more than one image (a lockup, a wordmark
     with a caption), so a tile renders a node.
   - The source shows 10 of 20 logos in a 5x2 grid. There are seven marks
     here, so a set is four: one row of four from `md`, 2x2 below it.
   - The window rolls on by a whole set and wraps (0-3, 4-6+0, 1-4 ...), so
     over a full cycle every mark is on screen equally often. The source's
     fixed sets would show the first mark twice as often as the rest.
   - The animated grid is hidden from assistive technology and a visually
     hidden list names every mark once, so a screen reader is not read a
     list that changes every three seconds.
   - No section padding or heading: the hero supplies both. */

export function LogoCloudWithSwapAnimation({
  logos,
  logosPerSet = 4,
  interval = 3000,
  className,
}) {
  const [currentSet, setCurrentSet] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSet((prev) => (prev + 1) % logos.length)
    }, interval)

    return () => clearInterval(timer)
  }, [logos.length, interval])

  const startIndex = (currentSet * logosPerSet) % logos.length
  const currentLogos = Array.from(
    { length: logosPerSet },
    (_, i) => logos[(startIndex + i) % logos.length]
  )

  return (
    <div className={className}>
      <ul className="sr-only">
        {logos.map((logo) => (
          <li key={logo.title}>{logo.title}</li>
        ))}
      </ul>
      <div
        aria-hidden="true"
        className={cn(
          'mx-auto grid max-w-4xl grid-cols-2 gap-8',
          logosPerSet === 4 && 'md:grid-cols-4'
        )}
      >
        <AnimatePresence mode="popLayout">
          {currentLogos.map((logo, index) => (
            <motion.div
              key={`${logo.title}-${currentSet}-${index}`}
              initial={{
                x: 40,
                opacity: 0,
                filter: 'blur(8px)',
              }}
              animate={{
                x: 0,
                opacity: 1,
                filter: 'blur(0px)',
              }}
              exit={{
                x: -40,
                opacity: 0,
                filter: 'blur(8px)',
              }}
              transition={{
                duration: 0.4,
                ease: 'easeOut',
                delay: index * 0.05,
              }}
              className="flex h-12 items-center justify-center"
            >
              {logo.node}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default LogoCloudWithSwapAnimation
