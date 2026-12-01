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
      className="grid size-16 shrink-0 place-items-center rounded-full bg-accent text-white shadow-sm transition active:scale-95 disabled:opacity-40 md:size-20"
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
        <p className="text-lg font-medium text-muted">Off</p>
        <p className="mt-2 text-[6rem] font-light leading-none tabular-nums text-muted">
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
        <div>
          <p className="flex items-start justify-center text-[5.25rem] font-light leading-none tabular-nums sm:text-[6.5rem] md:text-[8rem]">
            {state.targetTemp}
            <span className="mt-2 text-3xl text-muted md:mt-4">°C</span>
          </p>
          <p className="mt-2 text-muted">{roomText}</p>
        </div>
        <StepButton
          label="Increase temperature"
          disabled={disabled || state.targetTemp >= maxTargetTemp}
          onClick={() => onChange(state.targetTemp + 1)}
        >
          <PlusIcon className="size-8" />
        </StepButton>
      </div>
      <p className="mt-4 font-semibold text-accent">
        {modeLabels[state.mode]} · fan {fanLabel(state.fanSpeed)}
      </p>
    </Card>
  )
}
