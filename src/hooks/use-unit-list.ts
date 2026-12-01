import { useEffect, useState } from 'react'

import { fetchUnits } from '@/lib/api-client'
import type { UnitView } from '@/types/unit'

export function useUnitList() {
  const [units, setUnits] = useState<UnitView[]>()
  const [error, setError] = useState<string>()

  useEffect(() => {
    let cancelled = false
    fetchUnits()
      .then(next => {
        if (!cancelled) {
          setUnits(next)
        }
      })
      .catch((reason: Error) => {
        if (!cancelled) {
          setError(reason.message)
        }
      })
    return () => {
      cancelled = true
    }
  }, [])

  return { units, error }
}
