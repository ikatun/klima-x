import { Sheet } from '@/components/ui/Sheet'
import { ToggleRow } from '@/components/ui/ToggleRow'
import { cn } from '@/lib/cn'
import { horizontalSwingLabels, verticalSwingLabels } from '@/lib/unit-labels'
import { maxSwingPosition } from '@/lib/unit-limits'
import type { UnitPatch, UnitState } from '@/types/unit'

interface UnitOptionsProps {
  state: UnitState
  disabled: boolean
  onChange: (patch: UnitPatch) => void
  onClose: () => void
}

const positions = Array.from({ length: maxSwingPosition + 1 }, (_, position) => position)

// Fixed positions (2..6) fan out from -55deg to +55deg; position 0 is parked, 1 oscillates continuously.
function leverAngle(position: number) {
  if (position <= 1) return 0
  const steps = maxSwingPosition - 2
  const t = steps === 0 ? 0.5 : (position - 2) / steps
  return -55 + t * 110
}

interface SwingPickerProps {
  label: string
  labels: readonly string[]
  value: number
  disabled: boolean
  onChange: (value: number) => void
}

// A row of rusty angle levers for the unit's swing positions: parked, continuous swing, then fixed angle steps.
function SwingPicker({ label, labels, value, disabled, onChange }: SwingPickerProps) {
  return (
    <div className="py-3">
      <span className="mb-2 block text-lg font-medium uppercase tracking-wide">{label}</span>
      <div className="flex flex-wrap gap-3">
        {positions.map(position => {
          const active = position === value
          const dormant = !active || position === 0
          return (
            <button
              key={position}
              type="button"
              aria-pressed={active}
              disabled={disabled}
              onClick={() => onChange(position)}
              className="flex flex-col items-center gap-1 disabled:opacity-50"
            >
              <span className="angle-lever-slot flex items-end justify-center overflow-hidden">
                <span
                  className={cn(
                    'angle-lever-handle',
                    dormant && 'is-dormant',
                    active && position === 1 && 'is-swinging'
                  )}
                  style={active && position !== 1 ? { transform: `rotate(${leverAngle(position)}deg)` } : undefined}
                />
              </span>
              <span className={cn('text-[0.65rem] uppercase tracking-wide', active ? 'text-ink' : 'text-muted')}>
                {labels[position]}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function UnitOptions({ state, disabled, onChange, onClose }: UnitOptionsProps) {
  return (
    <Sheet title="More options" onClose={onClose}>
      <ToggleRow
        label="Unit light"
        checked={state.light}
        disabled={disabled}
        onChange={light => onChange({ light })}
      />
      <ToggleRow
        label="Health"
        hint="Air ionizer"
        checked={state.health}
        disabled={disabled}
        onChange={health => onChange({ health })}
      />
      <ToggleRow
        label="X-fan"
        hint="Dries the indoor unit after power off"
        checked={state.xfan}
        disabled={disabled}
        onChange={xfan => onChange({ xfan })}
      />
      <ToggleRow
        label="Energy saving"
        hint={state.mode === 'cool' ? undefined : 'Cool mode only'}
        checked={state.energySaving}
        disabled={disabled || state.mode !== 'cool'}
        onChange={energySaving => onChange({ energySaving })}
      />
      <SwingPicker
        label="Vertical swing"
        labels={verticalSwingLabels}
        value={state.swingVertical}
        disabled={disabled}
        onChange={swingVertical => onChange({ swingVertical })}
      />
      <SwingPicker
        label="Horizontal swing"
        labels={horizontalSwingLabels}
        value={state.swingHorizontal}
        disabled={disabled}
        onChange={swingHorizontal => onChange({ swingHorizontal })}
      />
    </Sheet>
  )
}
