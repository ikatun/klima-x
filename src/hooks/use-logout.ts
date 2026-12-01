import { useSelectedUnits } from '@/hooks/use-selected-units'
import { postLogout } from '@/lib/api-client'

// Logging out also forgets which units this device controls, so the next login starts from the unit picker.
export function useLogout() {
  const { reset } = useSelectedUnits()

  return async function logout() {
    await postLogout().catch(() => undefined)
    window.location.href = '/login'
    reset()
  }
}
