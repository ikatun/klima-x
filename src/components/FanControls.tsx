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
    'min-h-12 flex-1 rounded-2xl px-4 font-semibold transition active:scale-95 disabled:opacity-50',
    active ? 'bg-accent text-white' : 'bg-canvas text-ink hover:bg-line'
  )
}

export function FanControls({ state, disabled, onChange }: FanControlsProps) {
  return (
    <Card>
      <h2 className="mb-3 font-semibold text-muted">Fan</h2>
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
          Quiet
        </button>
        <button
          type="button"
          aria-pressed={state.turbo}
          disabled={disabled}
          onClick={() => onChange({ turbo: !state.turbo })}
          className={chipClasses(state.turbo)}
        >
          Turbo
        </button>
      </div>
    </Card>
  )
}
