import { useCallback, useSyncExternalStore } from 'react'

const LOADING = Symbol('loading')
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  window.addEventListener('storage', listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', listener)
  }
}

function writeItem(key: string, value: string | undefined) {
  try {
    if (value === undefined) {
      localStorage.removeItem(key)
    } else {
      localStorage.setItem(key, value)
    }
  } catch {
    // Private mode or blocked storage: the choice simply isn't remembered.
  }
  listeners.forEach(listener => listener())
}

// Returns `loading` during server rendering and hydration, so the UI never flashes the wrong screen.
export function useLocalStorage(key: string) {
  const read = useCallback(() => {
    try {
      return localStorage.getItem(key) ?? undefined
    } catch {
      return undefined
    }
  }, [key])
  const value = useSyncExternalStore<string | undefined | typeof LOADING>(subscribe, read, () => LOADING)
  const write = useCallback((next: string | undefined) => writeItem(key, next), [key])
  return { loading: value === LOADING, value: value === LOADING ? undefined : value, write }
}
