import { Card } from '@/components/ui/Card'
import { cn } from '@/lib/cn'
import { fanLabel } from '@/lib/unit-labels'
import { maxFanSpeed } from '@/lib/unit-limits'
import type { UnitPatch, UnitState } from '@/types/unit'

interface FanControlsProps {
  state: UnitState
  disabled: boolean
  className?: string
  onChange: (patch: UnitPatch) => void
}

const speeds = Array.from({ length: maxFanSpeed + 1 }, (_, speed) => speed)

function keyClasses(active: boolean) {
  return cn(
    'lever-cap min-h-0 overflow-hidden px-1 text-xs leading-none font-semibold uppercase disabled:opacity-50 wide:text-sm wide:tracking-wide roomy:text-base',
    active ? 'text-ink' : 'text-muted'
  )
}

// Six speed keys in one row on a phone, three over two when there is room, above the two fan overrides.
export function FanControls({ state, disabled, className, onChange }: FanControlsProps) {
  return (
    <Card className={cn('flex flex-col', className)}>
      <h2 className="mb-2 shrink-0 text-sm font-semibold tracking-widest text-muted short:hidden">Fan Throttle</h2>
      <div className="grid min-h-0 flex-1 grid-cols-6 gap-2 roomy:flex-[2] roomy:grid-cols-3">
        {speeds.map(speed => (
          <button
            key={speed}
            type="button"
            aria-pressed={speed === state.fanSpeed}
            disabled={disabled}
            onClick={() => onChange({ fanSpeed: speed })}
            className={keyClasses(speed === state.fanSpeed)}
          >
            {fanLabel(speed)}
          </button>
        ))}
      </div>
      <div className="mt-2 grid min-h-0 flex-1 grid-cols-2 gap-2">
        <button
          type="button"
          aria-pressed={state.quiet}
          disabled={disabled}
          onClick={() => onChange({ quiet: !state.quiet })}
          className={keyClasses(state.quiet)}
        >
          Silent Run
        </button>
        <button
          type="button"
          aria-pressed={state.turbo}
          disabled={disabled}
          onClick={() => onChange({ turbo: !state.turbo })}
          className={keyClasses(state.turbo)}
        >
          Full Ahead
        </button>
      </div>
    </Card>
  )
}
