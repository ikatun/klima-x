import type { ReactNode } from 'react'

import { MinusIcon, PlusIcon } from '@/components/icons'
import { Card } from '@/components/ui/Card'
import { cn } from '@/lib/cn'
import { fanLabel, modeLabels } from '@/lib/unit-labels'
import { maxTargetTemp, minTargetTemp } from '@/lib/unit-limits'
import type { UnitState } from '@/types/unit'

interface TemperatureHeroProps {
  state: UnitState
  disabled: boolean
  className?: string
  onChange: (targetTemp: number) => void
}

interface StepButtonProps {
  label: string
  area: 'minus' | 'plus'
  disabled: boolean
  onClick: () => void
  children: ReactNode
}

function StepButton({ label, area, disabled, onClick, children }: StepButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      style={{ gridArea: area }}
      className="hero-step power-lever grid place-items-center rounded-full text-[var(--brass)] disabled:opacity-40"
    >
      {children}
    </button>
  )
}

// The dial, its step buttons and the status line are laid out by the `hero-*` rules in globals.css, which size
// everything from the card's own box. While the unit is off the dial shows the room temperature instead.
export function TemperatureHero({ state, disabled, className, onChange }: TemperatureHeroProps) {
  const idle = !state.power
  const reading = idle ? state.roomTemp : state.targetTemp
  const roomText = state.roomTemp === undefined ? undefined : `Room ${state.roomTemp} °C`

  return (
    <Card className={cn('flex flex-col', className)}>
      <div className="hero-stage min-h-0 flex-1">
        <div className="hero-grid" data-idle={idle}>
          {!idle && (
            <StepButton
              label="Decrease temperature"
              area="minus"
              disabled={disabled || state.targetTemp <= minTargetTemp}
              onClick={() => onChange(state.targetTemp - 1)}
            >
              <MinusIcon className="size-1/2" />
            </StepButton>
          )}
          <div className="hero-dial gauge-dial flex flex-col items-center justify-center">
            <p
              className={cn(
                'hero-reading flex items-start font-mono leading-none tabular-nums',
                idle ? 'text-muted' : 'text-[var(--brass)]'
              )}
            >
              {reading ?? '–'}
              <span className="hero-unit text-muted">°C</span>
            </p>
            <p className="hero-caption text-muted">{idle ? 'in the room' : roomText}</p>
          </div>
          {!idle && (
            <StepButton
              label="Increase temperature"
              area="plus"
              disabled={disabled || state.targetTemp >= maxTargetTemp}
              onClick={() => onChange(state.targetTemp + 1)}
            >
              <PlusIcon className="size-1/2" />
            </StepButton>
          )}
          <p
            style={{ gridArea: 'status' }}
            className={cn(
              'text-center text-sm leading-tight font-semibold tracking-widest uppercase',
              idle ? 'text-muted' : 'text-accent'
            )}
          >
            {idle ? 'Engine stopped' : `${modeLabels[state.mode]} · fan ${fanLabel(state.fanSpeed)}`}
          </p>
        </div>
      </div>
    </Card>
  )
}
