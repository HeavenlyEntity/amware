'use client'

import { useEffect, useRef, useState } from 'react'

/* Sits beside the written address, never in place of it: for readers
   whose browser has no mail app set up. */
export function CopyEmail({ email }) {
  const [state, setState] = useState('idle')
  const timer = useRef(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const label = { idle: 'Copy', done: 'Copied', failed: 'Copy failed' }[state]
  return (
    <>
      <button
        type="button"
        className="wk-copy wk-label"
        aria-label="Copy email address"
        onClick={async () => {
          window.clearTimeout(timer.current)
          try {
            await navigator.clipboard.writeText(email)
            setState('done')
          } catch {
            setState('failed')
          }
          timer.current = window.setTimeout(() => setState('idle'), 2000)
        }}
      >
        {label}
      </button>
      <span role="status" className="wk-skip">
        {state === 'idle' ? '' : label}
      </span>
    </>
  )
}
