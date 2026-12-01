import type { ReactNode } from 'react'

import { MinusIcon, PlusIcon } from '@/components/icons'
import { Card } from '@/components/ui/Card'
import { fanLabel, modeLabels } from '@/lib/unit-labels'
import { maxTargetTemp, minTargetTemp } from '@/lib/unit-limits'
import type { UnitState } from '@/types/unit'

interface TemperatureHeroProps {
  state: UnitState
  disabled: boolean
  onChange: (targetTemp: number) => void
}

interface StepButtonProps {
  label: string
  disabled: boolean
  onClick: () => void
  children: ReactNode
}

function StepButton({ label, disabled, onClick, children }: StepButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="power-lever grid size-16 shrink-0 place-items-center rounded-full text-[var(--brass)] transition active:scale-95 disabled:opacity-40 md:size-20"
    >
      {children}
    </button>
  )
}

export function TemperatureHero({ state, disabled, onChange }: TemperatureHeroProps) {
  const roomText = state.roomTemp === undefined ? undefined : `Room ${state.roomTemp} °C`

  if (!state.power) {
    return (
      <Card className="py-6 text-center sm:py-10">
        <p className="text-lg font-medium uppercase tracking-widest text-muted">Engine Stopped</p>
        <p className="mt-2 font-mono text-[6rem] font-light leading-none tabular-nums text-muted">
          {state.roomTemp ?? '–'}
          <span className="align-top text-3xl">°C</span>
        </p>
        <p className="mt-3 text-muted">in the room</p>
      </Card>
    )
  }

  return (
    <Card className="text-center">
      <div className="flex items-center justify-between gap-2">
        <StepButton
          label="Decrease temperature"
          disabled={disabled || state.targetTemp <= minTargetTemp}
          onClick={() => onChange(state.targetTemp - 1)}
        >
          <MinusIcon className="size-8" />
        </StepButton>
        <div className="gauge-dial flex aspect-square flex-1 flex-col items-center justify-center px-2 py-6">
          <p className="flex items-start justify-center font-mono text-[4.25rem] font-light leading-none tabular-nums text-[var(--brass)] sm:text-[5.25rem] md:text-[6.5rem]">
            {state.targetTemp}
            <span className="mt-1 text-2xl text-muted md:mt-3">°C</span>
          </p>
          <p className="mt-2 text-xs text-muted">{roomText}</p>
        </div>
        <StepButton
          label="Increase temperature"
          disabled={disabled || state.targetTemp >= maxTargetTemp}
          onClick={() => onChange(state.targetTemp + 1)}
        >
          <PlusIcon className="size-8" />
        </StepButton>
      </div>
      <p className="mt-4 font-semibold uppercase tracking-widest text-accent">
        {modeLabels[state.mode]} · fan {fanLabel(state.fanSpeed)}
      </p>
    </Card>
  )
}
