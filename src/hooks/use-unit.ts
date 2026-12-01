import { useEffect, useMemo, useRef, useState } from 'react'

import { fetchUnit, patchUnit } from '@/lib/api-client'
import type { UnitPatch, UnitState, UnitView } from '@/types/unit'

const POLL_MS = 4000
// Several taps on + or - become one command, so the slow unit gets a single request.
const DEBOUNCE_MS = 500

// Polls the unit while its panel is active and sends changes with an optimistic overlay. The overlay is dropped once
// the unit's own confirming status comes back, so the screen always ends up showing what the unit really does.
export function useUnit(id: string, active: boolean) {
  const [view, setView] = useState<UnitView>()
  const [overlay, setOverlay] = useState<UnitPatch>({})
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string>()
  const [offline, setOffline] = useState(false)
  const unsent = useRef<UnitPatch>({})
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const inflight = useRef(false)
  const editing = useRef(false)

  useEffect(() => {
    if (!active) {
      return
    }
    let cancelled = false

    function poll() {
      if (editing.current || document.hidden) {
        return
      }
      fetchUnit(id)
        .then(next => {
          if (!cancelled && !editing.current) {
            setView(next)
            setOffline(false)
          }
        })
        .catch(() => {
          if (!cancelled) {
            setOffline(true)
          }
        })
    }

    poll()
    const interval = setInterval(poll, POLL_MS)
    document.addEventListener('visibilitychange', poll)
    return () => {
      cancelled = true
      clearInterval(interval)
      document.removeEventListener('visibilitychange', poll)
    }
  }, [id, active])

  async function flush() {
    if (inflight.current) {
      timer.current = setTimeout(flush, DEBOUNCE_MS)
      return
    }
    const patch = unsent.current
    unsent.current = {}
    inflight.current = true
    setSending(true)
    try {
      const next = await patchUnit(id, patch)
      setView(next)
      const keys = Object.keys(patch) as (keyof UnitPatch)[]
      if (!next.state || keys.some(key => next.state?.[key] !== patch[key])) {
        setError('The unit did not accept the change.')
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'The change was not sent.')
    } finally {
      inflight.current = false
      setSending(false)
      setOverlay(unsent.current)
      editing.current = Object.keys(unsent.current).length > 0
    }
  }

  function change(patch: UnitPatch) {
    editing.current = true
    unsent.current = { ...unsent.current, ...patch }
    setOverlay(current => ({ ...current, ...patch }))
    setError(undefined)
    clearTimeout(timer.current)
    timer.current = setTimeout(flush, DEBOUNCE_MS)
  }

  function reload() {
    fetchUnit(id)
      .then(next => {
        setView(next)
        setOffline(false)
      })
      .catch(() => setOffline(true))
  }

  const state = useMemo<UnitState | undefined>(
    () => (view?.state ? { ...view.state, ...overlay } : undefined),
    [view, overlay]
  )

  return { view, state, sending, error, offline, change, reload }
}
