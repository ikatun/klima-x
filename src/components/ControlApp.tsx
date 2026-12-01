'use client'

import { useState } from 'react'

import { LogoutIcon } from '@/components/icons'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { UnitPanel } from '@/components/UnitPanel'
import { UnitPicker } from '@/components/UnitPicker'
import { useLogout } from '@/hooks/use-logout'
import { useSelectedUnits } from '@/hooks/use-selected-units'
import { useUnitList } from '@/hooks/use-unit-list'
import { cn } from '@/lib/cn'

export function ControlApp() {
  const { loading, selected, activeId, setActive, select } = useSelectedUnits()
  const { units } = useUnitList()
  const logout = useLogout()
  const [confirmingLogout, setConfirmingLogout] = useState(false)

  if (loading) {
    return <div className="h-dvh" />
  }
  if (selected.length === 0) {
    return <UnitPicker onConfirm={select} />
  }

  function nameOf(id: string) {
    return units?.find(unit => unit.id === id)?.name ?? id
  }

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <header className="z-20 shrink-0 border-b-2 border-line bg-surface pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex w-full max-w-5xl items-center gap-2 py-2 pr-[max(0.75rem,env(safe-area-inset-right))] pl-[max(0.75rem,env(safe-area-inset-left))]">
          {selected.length === 1 ? (
            <h1 className="min-w-0 flex-1 truncate px-1 text-xl font-semibold">{nameOf(selected[0])}</h1>
          ) : (
            <div role="tablist" className="flex min-w-0 flex-1 gap-2">
              {selected.map(id => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={id === activeId}
                  data-engaged={id === activeId}
                  onClick={() => setActive(id)}
                  className={cn(
                    'lever-cap min-h-11 min-w-0 flex-1 truncate px-1 text-[0.8rem] font-semibold uppercase wide:text-base wide:tracking-wide',
                    id === activeId ? 'text-ink' : 'text-muted'
                  )}
                >
                  {nameOf(id)}
                </button>
              ))}
            </div>
          )}
          <button
            type="button"
            aria-label="Log out"
            onClick={() => setConfirmingLogout(true)}
            className="lever-cap grid size-11 shrink-0 place-items-center text-muted"
          >
            <LogoutIcon />
          </button>
        </div>
      </header>
      <div className="min-h-0 flex-1">
        {selected.map(id => (
          <UnitPanel key={id} unitId={id} active={id === activeId} />
        ))}
      </div>
      {confirmingLogout && (
        <ConfirmDialog
          title="Log out?"
          message="This device will forget its units and ask for the password again."
          confirmLabel="Log out"
          onConfirm={() => void logout()}
          onCancel={() => setConfirmingLogout(false)}
        />
      )}
    </div>
  )
}
