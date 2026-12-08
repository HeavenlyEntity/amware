'use client'

import { Pause, Play } from 'lucide-react'
import { createContext, useContext, useState } from 'react'
import { MotionConfig } from 'motion/react'
import { useMediaQuery } from '@/hooks/use-client-value'

const MotionPreferences = createContext(null)

export function AccessibilityProvider({ children }) {
  const systemReduced = useMediaQuery('(prefers-reduced-motion: reduce)', true)
  const [paused, setPaused] = useState(false)
  const reduced = systemReduced || paused
  return (
    <MotionPreferences.Provider
      value={{ reduced, paused, setPaused, systemReduced }}
    >
      <MotionConfig reducedMotion="user">
        <div data-reduced-motion={reduced ? 'true' : undefined}>{children}</div>
      </MotionConfig>
    </MotionPreferences.Provider>
  )
}

export function useReducedMotion() {
  const preferences = useContext(MotionPreferences)
  const systemReduced = useMediaQuery('(prefers-reduced-motion: reduce)', true)
  return preferences?.reduced ?? systemReduced
}

/* The site-wide pause for continuous animation (WCAG 2.2.2). By default it
   is a text button. `variant="icon"` is the footer's form: a round icon
   button the size of the social links beside it, with the same words as its
   accessible name and tooltip. The name stays "Pause continuous animations"
   in both states and `aria-pressed` carries the state, as a toggle button
   should; the icon flips to Play so the state is visible too. */
export function MotionToggle({ variant = 'text', className = '' }) {
  const preferences = useContext(MotionPreferences)
  if (!preferences) return null
  const { paused, setPaused, systemReduced } = preferences
  const label = systemReduced
    ? 'Reduced motion enabled'
    : 'Pause continuous animations'
  const shared = {
    type: 'button',
    'aria-pressed': paused || systemReduced,
    disabled: systemReduced,
    onClick: () => setPaused(!paused),
  }

  if (variant === 'icon') {
    const Icon = paused || systemReduced ? Play : Pause
    return (
      <button
        {...shared}
        aria-label={label}
        title={label}
        className={`flex h-11 w-11 items-center justify-center rounded-full disabled:cursor-default ${className}`}
      >
        <Icon className="h-4 w-4" aria-hidden="true" />
      </button>
    )
  }

  return (
    <button
      {...shared}
      className={`min-h-11 rounded-md px-3 py-2 text-sm underline underline-offset-4 disabled:cursor-default ${className}`}
    >
      {label}
    </button>
  )
}
