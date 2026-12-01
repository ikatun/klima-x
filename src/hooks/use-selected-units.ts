import { useCallback, useMemo } from 'react'

import { useLocalStorage } from '@/hooks/use-local-storage'

const SELECTED_KEY = 'gree.selectedUnitIds'
const ACTIVE_KEY = 'gree.activeUnit'

function parseIds(raw: string | undefined) {
  try {
    const parsed: unknown = raw === undefined ? undefined : JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : []
  } catch {
    return []
  }
}

// Several homes can share one LAN, so each browser remembers which units it controls. This is a convenience filter,
// not access control: the API serves every unit to anyone with the password.
export function useSelectedUnits() {
  const selection = useLocalStorage(SELECTED_KEY)
  const active = useLocalStorage(ACTIVE_KEY)
  const selected = useMemo(() => parseIds(selection.value), [selection.value])

  const select = useCallback(
    (ids: string[]) => {
      selection.write(JSON.stringify(ids))
      active.write(undefined)
    },
    [selection, active]
  )
  const reset = useCallback(() => {
    selection.write(undefined)
    active.write(undefined)
  }, [selection, active])

  const activeId = active.value !== undefined && selected.includes(active.value) ? active.value : selected[0]
  return { loading: selection.loading, selected, activeId, setActive: active.write, select, reset }
}
