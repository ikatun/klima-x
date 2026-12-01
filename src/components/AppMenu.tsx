'use client'

import { Button } from '@/components/ui/Button'
import { Sheet } from '@/components/ui/Sheet'
import { postLogout } from '@/lib/api-client'

interface AppMenuProps {
  onClose: () => void
}

export function AppMenu({ onClose }: AppMenuProps) {
  async function logout() {
    await postLogout().catch(() => undefined)
    window.location.href = '/login'
  }

  return (
    <Sheet title="Settings" onClose={onClose}>
      <Button variant="danger" className="w-full" onClick={logout}>
        Log out
      </Button>
    </Sheet>
  )
}
