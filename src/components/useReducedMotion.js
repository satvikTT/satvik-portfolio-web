'use client'
import { useSyncExternalStore } from 'react'

const query = '(prefers-reduced-motion: reduce)'
function observe(notify) {
  const media = window.matchMedia(query)
  media.addEventListener('change', notify)
  return () => media.removeEventListener('change', notify)
}

// Use the same first render for the server and the client. The CSS media query
// applies immediately, including on devices that disable animations.
export function useReducedMotion() {
  return useSyncExternalStore(
    observe,
    () => window.matchMedia(query).matches,
    () => false,
  )
}
