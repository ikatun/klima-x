'use client'

import { useState } from 'react'

import { CheckIcon } from '@/components/icons'
import { Banner } from '@/components/ui/Banner'
import { Button } from '@/components/ui/Button'
import { useUnitList } from '@/hooks/use-unit-list'
import { cn } from '@/lib/cn'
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
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-6 px-4 py-8 md:max-w-xl">
      <div>
        <h1 className="text-3xl font-bold">Which units do you want to control?</h1>
        <p className="mt-2 text-muted">
          Your choice is remembered on this device. You can change it later in settings (Reset app).
        </p>
      </div>
      {error && <Banner tone="error">{error}</Banner>}
      <div className="space-y-3">
        {!units && !error && <div className="h-24 animate-pulse rounded-3xl bg-surface" />}
        {units?.length === 0 && (
          <Banner tone="warning">
            No units were found on the network. Check that they are connected to Wi-Fi and on the same network as
            the server.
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
              className={cn(
                'flex min-h-24 items-center gap-4 rounded-3xl border-2 bg-surface p-5 transition peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent',
                chosen.includes(unit.id) ? 'border-accent' : 'border-line'
              )}
            >
              <span
                className={cn(
                  'grid size-9 shrink-0 place-items-center rounded-full border-2 text-white transition',
                  chosen.includes(unit.id) ? 'border-accent bg-accent' : 'border-line'
                )}
              >
                {chosen.includes(unit.id) && <CheckIcon className="size-5" />}
              </span>
              <span className="flex-1">
                <span className="block text-xl font-semibold">{unit.name}</span>
                <span className="block text-sm text-muted">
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
      <Button variant="primary" disabled={chosen.length === 0} onClick={() => onConfirm(chosen)}>
        Continue
      </Button>
    </main>
  )
}
