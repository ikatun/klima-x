'use client'

import { useState } from 'react'

import { FanControls } from '@/components/FanControls'
import { PowerIcon, SettingsIcon } from '@/components/icons'
import { ModeSelector } from '@/components/ModeSelector'
import { TemperatureHero } from '@/components/TemperatureHero'
import { Banner } from '@/components/ui/Banner'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { UnitOptions } from '@/components/UnitOptions'
import { useUnit } from '@/hooks/use-unit'
import { formatAge } from '@/lib/format-age'

interface UnitPanelProps {
  unitId: string
  active: boolean
}

function PanelSkeleton() {
  return (
    <div className="animate-pulse space-y-4">
      <div className="h-64 rounded-3xl bg-surface" />
      <div className="h-36 rounded-3xl bg-surface" />
    </div>
  )
}

// All selected units stay mounted so a pending change survives switching tabs; only the active one polls.
export function UnitPanel({ unitId, active }: UnitPanelProps) {
  const { view, state, sending, error, offline, change, reload } = useUnit(unitId, active)
  const [optionsOpen, setOptionsOpen] = useState(false)

  const unreachable = view !== undefined && !view.reachable
  const accent = state?.power ? state.mode : 'off'

  return (
    <main
      hidden={!active}
      data-mode={accent}
      className="flex h-full min-h-0 w-full flex-1 flex-col overflow-hidden bg-[color-mix(in_oklab,var(--accent)_10%,var(--canvas))] transition-colors"
    >
      <div className="mx-auto w-full max-w-md flex-1 overflow-y-auto overscroll-contain px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 md:max-w-4xl">
        {!view && !offline && <PanelSkeleton />}
        {offline && !view && (
          <Card className="space-y-4 text-center">
            <p className="text-lg font-semibold">No connection to the server</p>
            <Button onClick={reload}>Try again</Button>
          </Card>
        )}
        {view && !state && (
          <Card className="space-y-4 text-center">
            <p className="text-lg font-semibold">{view.name} is unavailable</p>
            <p className="text-muted">Check that the unit is connected to Wi-Fi.</p>
            <Button onClick={reload}>Try again</Button>
          </Card>
        )}
        {view && state && (
          <div className="space-y-3 sm:space-y-4">
            {unreachable && (
              <Banner tone="warning">
                Unit is currently unavailable (last seen {view.updatedAt ? formatAge(view.updatedAt) : 'unknown'}).
              </Banner>
            )}
            {offline && !unreachable && <Banner tone="warning">No connection to the server.</Banner>}
            {error && <Banner tone="error">{error}</Banner>}
            <div className="md:grid md:grid-cols-2 md:items-start md:gap-6">
              <div className="space-y-3 sm:space-y-4">
                <TemperatureHero state={state} disabled={unreachable} onChange={targetTemp => change({ targetTemp })} />
                <div className="px-0 pt-2">
                  <Button
                    variant={state.power ? 'secondary' : 'primary'}
                    disabled={unreachable}
                    onClick={() => change({ power: !state.power })}
                    className="mx-auto w-full max-w-md md:max-w-none"
                  >
                    <PowerIcon />
                    {state.power ? 'Turn off' : 'Turn on'}
                    {sending && <span className="text-sm font-normal opacity-70">sending…</span>}
                  </Button>
                </div>
              </div>
              {state.power && (
                <div className="mt-3 space-y-3 sm:mt-4 sm:space-y-4 md:mt-0">
                  <ModeSelector mode={state.mode} disabled={unreachable} onChange={mode => change({ mode })} />
                  <FanControls state={state} disabled={unreachable} onChange={change} />
                  <Button className="w-full" onClick={() => setOptionsOpen(true)}>
                    <SettingsIcon />
                    More options
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
      {optionsOpen && state && (
        <UnitOptions state={state} disabled={unreachable} onChange={change} onClose={() => setOptionsOpen(false)} />
      )}
    </main>
  )
}
