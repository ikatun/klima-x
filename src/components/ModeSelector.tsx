import type { ComponentType } from 'react'

import { AutoIcon, CoolIcon, DryIcon, FanIcon, HeatIcon } from '@/components/icons'
import { Card } from '@/components/ui/Card'
import { cn } from '@/lib/cn'
import { modeLabels } from '@/lib/unit-labels'
import { type UnitMode, unitModes } from '@/types/unit'

interface ModeSelectorProps {
  mode: UnitMode
  disabled: boolean
  onChange: (mode: UnitMode) => void
}

const modeIcons: Record<UnitMode, ComponentType<{ className?: string }>> = {
  auto: AutoIcon,
  cool: CoolIcon,
  dry: DryIcon,
  fan: FanIcon,
  heat: HeatIcon
}

export function ModeSelector({ mode, disabled, onChange }: ModeSelectorProps) {
  return (
    <Card>
      <h2 className="mb-3 font-semibold text-muted">Mode</h2>
      <div className="grid grid-cols-5 gap-2">
        {unitModes.map(option => {
          const ModeIcon = modeIcons[option]
          return (
            <button
              key={option}
              type="button"
              aria-pressed={option === mode}
              disabled={disabled}
              onClick={() => onChange(option)}
              className={cn(
                'flex min-h-16 flex-col items-center justify-center gap-1 rounded-2xl text-xs font-semibold transition active:scale-95 disabled:opacity-50 sm:min-h-20 sm:text-sm',
                option === mode ? 'bg-accent text-white' : 'bg-canvas text-ink hover:bg-line'
              )}
            >
              <ModeIcon className="size-7" />
              {modeLabels[option]}
            </button>
          )
        })}
      </div>
    </Card>
  )
}
