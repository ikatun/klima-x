import type { ComponentType } from 'react'

import { AutoIcon, CoolIcon, DryIcon, FanIcon, HeatIcon } from '@/components/icons'
import { Card } from '@/components/ui/Card'
import { cn } from '@/lib/cn'
import { modeLabels } from '@/lib/unit-labels'
import { type UnitMode, unitModes } from '@/types/unit'

interface ModeSelectorProps {
  mode: UnitMode
  disabled: boolean
  className?: string
  onChange: (mode: UnitMode) => void
}

const modeIcons: Record<UnitMode, ComponentType<{ className?: string }>> = {
  auto: AutoIcon,
  cool: CoolIcon,
  dry: DryIcon,
  fan: FanIcon,
  heat: HeatIcon
}

// One row of five keys on a phone; with room to spare the keys regroup as three over two so they stay squarish.
export function ModeSelector({ mode, disabled, className, onChange }: ModeSelectorProps) {
  return (
    <Card className={cn('flex flex-col', className)}>
      <h2 className="mb-2 shrink-0 text-sm font-semibold tracking-widest text-muted short:hidden">Mode Selector</h2>
      <div className="grid min-h-0 flex-1 grid-cols-5 gap-2 roomy:grid-cols-6">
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
                'lever-cap flex min-h-0 flex-col items-center justify-center gap-1 overflow-hidden text-[0.65rem] font-semibold tracking-wide uppercase disabled:opacity-50 roomy:col-span-2 roomy:text-sm roomy:[&:nth-child(n+4)]:col-span-3',
                option === mode ? 'text-ink' : 'text-muted'
              )}
            >
              <ModeIcon className="size-7 shrink-0 roomy:size-9" />
              {modeLabels[option]}
            </button>
          )
        })}
      </div>
    </Card>
  )
}
