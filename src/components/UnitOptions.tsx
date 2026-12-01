import { useCallback, useRef, useState } from 'react'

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

// The bar travels between 10% and 90% of the track so it (and its notches) never sit under the
// rounded ends; position 1 (continuous swing) pumps back and forth instead of resting on a notch.
function leftPercent(position: number) {
  return 10 + (position / maxSwingPosition) * 80
}

interface SwingPickerProps {
  label: string
  labels: readonly string[]
  value: number
  disabled: boolean
  onChange: (value: number) => void
}

// One rusty pull-lever per axis, laid on its side: the lever and its labelled positions are the
// same control, no separate buttons beside it. Each position's name sits directly under its
// notch, and the bar can be tapped straight to a position or dragged along the track to it.
function SwingPicker({ label, labels, value, disabled, onChange }: SwingPickerProps) {
  const swinging = value === 1
  const trackRef = useRef<HTMLDivElement>(null)
  const [dragging, setDragging] = useState(false)

  const positionFromClientX = useCallback((clientX: number) => {
    const track = trackRef.current
    if (!track) return value
    const rect = track.getBoundingClientRect()
    const ratio = (clientX - rect.left) / rect.width
    const percent = Math.min(90, Math.max(10, ratio * 100))
    const nearest = Math.round(((percent - 10) / 80) * maxSwingPosition)
    return Math.min(maxSwingPosition, Math.max(0, nearest))
  }, [value])

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (disabled) return
    event.currentTarget.setPointerCapture(event.pointerId)
    setDragging(true)
    onChange(positionFromClientX(event.clientX))
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragging || disabled) return
    onChange(positionFromClientX(event.clientX))
  }

  function endDrag() {
    setDragging(false)
  }

  return (
    <div className="py-3">
      <span className="mb-2 block text-lg font-medium uppercase tracking-wide">{label}</span>
      <div
        ref={trackRef}
        className="lever-slot"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        {positions.map(position => (
          <span key={position} className="lever-detent" style={{ left: `${leftPercent(position)}%` }} />
        ))}
        <span
          className={cn('lever-bar', swinging && 'is-swinging', dragging && 'is-dragging')}
          style={swinging ? undefined : { left: `${leftPercent(value)}%` }}
        />
      </div>
      <div className="relative mt-1.5 h-8">
        {positions.map(position => (
          <button
            key={position}
            type="button"
            aria-pressed={position === value}
            disabled={disabled}
            onClick={() => onChange(position)}
            style={{ left: `${leftPercent(position)}%`, top: position % 2 === 1 ? '1.1rem' : 0 }}
            className={cn(
              'absolute flex min-h-6 -translate-x-1/2 items-start justify-center whitespace-nowrap text-[0.6rem] font-semibold uppercase tracking-tight disabled:opacity-50',
              position === value ? 'text-accent' : 'text-muted'
            )}
          >
            {labels[position]}
          </button>
        ))}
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
