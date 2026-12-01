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
import { cn } from '@/lib/cn'
import { formatAge } from '@/lib/format-age'

interface UnitPanelProps {
  unitId: string
  active: boolean
}

// All selected units stay mounted so a pending change survives switching tabs; only the active one polls.
//
// The panel never scrolls. Every block is a flex item sized as a share of the free height, so the same controls
// fill a folded phone, an unfolded one and a desktop window. On a narrow screen the two groups dissolve
// (`contents`) into one column; on a wide one they sit side by side.
export function UnitPanel({ unitId, active }: UnitPanelProps) {
  const { view, state, sending, error, offline, change, reload } = useUnit(unitId, active)
  const [optionsOpen, setOptionsOpen] = useState(false)

  const unreachable = view !== undefined && !view.reachable
  const accent = state?.power ? state.mode : 'off'

  return (
    <main
      hidden={!active}
      data-mode={accent}
      className="flex h-full min-h-0 items-center justify-center overflow-hidden bg-[color-mix(in_oklab,var(--accent)_10%,var(--canvas))] transition-colors"
    >
      <div className="flex h-full max-h-[60rem] w-full max-w-5xl flex-col gap-3 pt-3 pr-[max(0.75rem,env(safe-area-inset-right))] pb-[max(0.75rem,env(safe-area-inset-bottom))] pl-[max(0.75rem,env(safe-area-inset-left))]">
        {!view && !offline && <div className="hull-panel min-h-0 flex-1 animate-pulse" />}
        {offline && !view && (
          <Card className="m-auto w-full max-w-md space-y-4 text-center">
            <p className="text-lg font-semibold">No connection to the server</p>
            <Button onClick={reload}>Try again</Button>
          </Card>
        )}
        {view && !state && (
          <Card className="m-auto w-full max-w-md space-y-4 text-center">
            <p className="text-lg font-semibold">{view.name} is unavailable</p>
            <p className="text-muted">Check that the unit is connected to Wi-Fi.</p>
            <Button onClick={reload}>Try again</Button>
          </Card>
        )}
        {view && state && (
          <>
            {unreachable && (
              <Banner tone="warning">
                Unit is currently unavailable (last seen {view.updatedAt ? formatAge(view.updatedAt) : 'unknown'}).
              </Banner>
            )}
            {offline && !unreachable && <Banner tone="warning">No connection to the server.</Banner>}
            {error && <Banner tone="error">{error}</Banner>}
            <div
              className={cn(
                'mx-auto flex min-h-0 w-full flex-1 flex-col gap-3',
                state.power ? 'wide:grid wide:grid-cols-2 wide:grid-rows-[minmax(0,1fr)] wide:gap-4' : 'max-w-xl'
              )}
            >
              <div className="contents wide:flex wide:min-h-0 wide:flex-1 wide:flex-col wide:gap-3">
                <TemperatureHero
                  state={state}
                  disabled={unreachable}
                  className="min-h-0 flex-[5]"
                  onChange={targetTemp => change({ targetTemp })}
                />
                <Button
                  variant={state.power ? 'secondary' : 'primary'}
                  disabled={unreachable}
                  onClick={() => change({ power: !state.power })}
                  className="shrink-0"
                >
                  <PowerIcon />
                  {state.power ? 'Turn off' : 'Turn on'}
                  {sending && <span className="text-sm font-normal normal-case opacity-70">sending…</span>}
                </Button>
              </div>
              {state.power && (
                <div className="contents wide:flex wide:min-h-0 wide:flex-1 wide:flex-col wide:gap-3">
                  <ModeSelector
                    mode={state.mode}
                    disabled={unreachable}
                    className="min-h-0 flex-[2]"
                    onChange={mode => change({ mode })}
                  />
                  <FanControls state={state} disabled={unreachable} className="min-h-0 flex-[3]" onChange={change} />
                  <Button className="shrink-0 short:min-h-11" onClick={() => setOptionsOpen(true)}>
                    <SettingsIcon />
                    More options
                  </Button>
                </div>
              )}
            </div>
          </>
        )}
      </div>
      {optionsOpen && state && (
        <UnitOptions state={state} disabled={unreachable} onChange={change} onClose={() => setOptionsOpen(false)} />
      )}
    </main>
  )
}
