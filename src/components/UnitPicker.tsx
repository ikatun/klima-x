'use client'

import { useState } from 'react'

import { Banner } from '@/components/ui/Banner'
import { Button } from '@/components/ui/Button'
import { useUnitList } from '@/hooks/use-unit-list'
import { formatMac } from '@/lib/format-mac'

interface UnitPickerProps {
  onConfirm: (ids: string[]) => void
}

export function UnitPicker({ onConfirm }: UnitPickerProps) {
  const { units, error } = useUnitList()
  const [chosen, setChosen] = useState<string[]>([])

  function toggle(id: string) {
    setChosen(current => (current.includes(id) ? current.filter(other => other !== id) : [...current, id]))
  }

  return (
    <main className="mx-auto flex h-dvh w-full max-w-xl flex-col gap-5 overflow-hidden px-4 pt-[env(safe-area-inset-top)] pb-[max(1rem,env(safe-area-inset-bottom))]">
      <div className="min-h-0 flex-1" />
      <div className="shrink-0">
        <h1 className="text-2xl font-bold">Which units do you want to control?</h1>
        <p className="mt-2 text-muted">Your choice is remembered on this device. Log out to choose again.</p>
      </div>
      {error && <Banner tone="error">{error}</Banner>}
      {/* The only list that may scroll: the number of units on the network is not known in advance. */}
      <div className="-mx-1 min-h-24 space-y-3 overflow-y-auto overscroll-contain px-1 pb-2">
        {!units && !error && <div className="hull-panel h-20 animate-pulse" />}
        {units?.length === 0 && (
          <Banner tone="warning">
            No units were found on the network. Check that they are connected to Wi-Fi and on the same network as the
            server.
          </Banner>
        )}
        {units?.map(unit => (
          <label key={unit.id} className="block cursor-pointer">
            <input
              type="checkbox"
              className="peer sr-only"
              checked={chosen.includes(unit.id)}
              onChange={() => toggle(unit.id)}
            />
            <span
              data-engaged={chosen.includes(unit.id)}
              className="lever-cap flex min-h-20 items-center gap-4 p-4 peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent"
            >
              <span className="indicator-lamp" data-lit={chosen.includes(unit.id)} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xl font-semibold tracking-wide uppercase">{unit.name}</span>
                <span className="block truncate text-sm text-muted">
                  {unit.device.host} · {formatMac(unit.device.mac)}
                </span>
                <span className="block text-sm text-muted">
                  {unit.reachable ? 'Available' : 'Currently unavailable'}
                  {unit.state && unit.reachable ? ` · ${unit.state.power ? 'on' : 'off'}` : ''}
                </span>
              </span>
            </span>
          </label>
        ))}
      </div>
      <Button variant="primary" className="shrink-0" disabled={chosen.length === 0} onClick={() => onConfirm(chosen)}>
        Continue
      </Button>
      <div className="min-h-0 flex-1" />
    </main>
  )
}
