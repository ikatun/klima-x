import { Card } from '@/components/ui/Card'
import { cn } from '@/lib/cn'
import { fanLabel } from '@/lib/unit-labels'
import { maxFanSpeed } from '@/lib/unit-limits'
import type { UnitPatch, UnitState } from '@/types/unit'

interface FanControlsProps {
  state: UnitState
  disabled: boolean
  onChange: (patch: UnitPatch) => void
}

const speeds = Array.from({ length: maxFanSpeed + 1 }, (_, speed) => speed)

function chipClasses(active: boolean) {
  return cn(
    'lever-cap min-h-12 flex-1 px-2 text-xs font-semibold uppercase leading-none tracking-normal text-muted disabled:opacity-50 sm:text-sm sm:tracking-wide',
    active && 'text-ink'
  )
}

export function FanControls({ state, disabled, onChange }: FanControlsProps) {
  return (
    <Card>
      <h2 className="mb-3 font-semibold tracking-widest text-muted">Fan Throttle</h2>
      <div className="grid grid-cols-6 gap-2">
        {speeds.map(speed => (
          <button
            key={speed}
            type="button"
            aria-pressed={speed === state.fanSpeed}
            disabled={disabled}
            onClick={() => onChange({ fanSpeed: speed })}
            className={cn(chipClasses(speed === state.fanSpeed), 'px-0')}
          >
            {fanLabel(speed)}
          </button>
        ))}
      </div>
      <div className="mt-2 flex gap-2">
        <button
          type="button"
          aria-pressed={state.quiet}
          disabled={disabled}
          onClick={() => onChange({ quiet: !state.quiet })}
          className={chipClasses(state.quiet)}
        >
          Silent Run
        </button>
        <button
          type="button"
          aria-pressed={state.turbo}
          disabled={disabled}
          onClick={() => onChange({ turbo: !state.turbo })}
          className={chipClasses(state.turbo)}
        >
          Full Ahead
        </button>
      </div>
    </Card>
  )
}
