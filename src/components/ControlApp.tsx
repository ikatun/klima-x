'use client'

import { useState } from 'react'

import { AppMenu } from '@/components/AppMenu'
import { SettingsIcon } from '@/components/icons'
import { UnitPanel } from '@/components/UnitPanel'
import { UnitPicker } from '@/components/UnitPicker'
import { useSelectedUnits } from '@/hooks/use-selected-units'
import { useUnitList } from '@/hooks/use-unit-list'
import { cn } from '@/lib/cn'

export function ControlApp() {
  const { loading, selected, activeId, setActive, select } = useSelectedUnits()
  const { units } = useUnitList()
  const [menuOpen, setMenuOpen] = useState(false)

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
      <header className="z-20 shrink-0 border-b border-line bg-surface/90 pt-[env(safe-area-inset-top)] backdrop-blur">
        <div className="mx-auto flex w-full max-w-md items-center gap-2 px-4 py-2 md:max-w-4xl">
          {selected.length === 1 ? (
            <h1 className="flex-1 text-xl font-semibold">{nameOf(selected[0])}</h1>
          ) : (
            <div role="tablist" className="flex flex-1 gap-1 rounded-2xl bg-canvas p-1">
              {selected.map(id => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={id === activeId}
                  onClick={() => setActive(id)}
                  className={cn(
                    'min-h-11 flex-1 rounded-xl px-3 font-semibold transition',
                    id === activeId ? 'bg-surface shadow-sm' : 'text-muted'
                  )}
                >
                  {nameOf(id)}
                </button>
              ))}
            </div>
          )}
          <button
            type="button"
            aria-label="Settings"
            onClick={() => setMenuOpen(true)}
            className="grid size-12 shrink-0 place-items-center rounded-full text-muted hover:bg-canvas"
          >
            <SettingsIcon />
          </button>
        </div>
      </header>
      <div className="min-h-0 flex-1">
        {selected.map(id => (
          <UnitPanel key={id} unitId={id} active={id === activeId} />
        ))}
      </div>
      {menuOpen && <AppMenu onClose={() => setMenuOpen(false)} />}
    </div>
  )
}
