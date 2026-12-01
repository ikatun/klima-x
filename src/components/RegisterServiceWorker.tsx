'use client'

import { useEffect } from 'react'

// Chrome's richer "Add to Home Screen" install prompt requires a registered service worker with a
// fetch handler, even one that does no offline caching of its own.
export function RegisterServiceWorker() {
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => undefined)
    }
  }, [])

  return null
}
