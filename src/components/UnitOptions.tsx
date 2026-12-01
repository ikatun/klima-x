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

// Bar height as a percent of the slot's travel, 0 (bottom) to 100 (top); position 1 (continuous
// swing) pumps up and down instead of resting at a fixed height.
function barPercent(position: number) {
  return (position / maxSwingPosition) * 100
}

interface SwingPickerProps {
  label: string
  labels: readonly string[]
  value: number
  disabled: boolean
  onChange: (value: number) => void
}

// One rusty pull-lever per axis: a bar riding in a notched track that is pulled up or down to the
// selected position, with the position also pickable directly via small buttons beside it.
function SwingPicker({ label, labels, value, disabled, onChange }: SwingPickerProps) {
  const swinging = value === 1

  return (
    <div className="py-3">
      <span className="mb-2 block text-lg font-medium uppercase tracking-wide">{label}</span>
      <div className="flex items-start gap-4">
        <span className="lever-slot shrink-0">
          {positions.map(position => (
            <span key={position} className="lever-detent" style={{ bottom: `${barPercent(position)}%` }} />
          ))}
          <span
            className={cn('lever-bar', swinging && 'is-swinging')}
            style={swinging ? undefined : { bottom: `${barPercent(value)}%` }}
          />
        </span>
        <div className="flex flex-1 flex-col gap-2 pt-1">
          <span className="text-sm font-semibold uppercase tracking-wide text-accent">{labels[value]}</span>
          <div className="flex flex-col gap-1.5">
            {positions
              .slice()
              .reverse()
              .map(position => (
                <button
                  key={position}
                  type="button"
                  aria-pressed={position === value}
                  disabled={disabled}
                  onClick={() => onChange(position)}
                  data-engaged={position === value}
                  className="lever-notch min-h-8 px-2 text-left text-[0.65rem] font-semibold uppercase tracking-wide disabled:opacity-50"
                >
                  {labels[position]}
                </button>
              ))}
          </div>
        </div>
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
