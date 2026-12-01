import { type PointerEvent, useRef, useState } from 'react'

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

// The bar travels between these two percentages of the track, so neither it nor the notches sit under the
// rounded ends.
const travelStart = 10
const travelEnd = 90

function leftPercent(position: number) {
  return travelStart + (position / maxSwingPosition) * (travelEnd - travelStart)
}

function nearestPosition(track: HTMLElement, clientX: number) {
  const rect = track.getBoundingClientRect()
  const percent = ((clientX - rect.left) / rect.width) * 100
  const position = Math.round(((percent - travelStart) / (travelEnd - travelStart)) * maxSwingPosition)
  return Math.min(maxSwingPosition, Math.max(0, position))
}

interface SwingPickerProps {
  label: string
  labels: readonly string[]
  value: number
  disabled: boolean
  onChange: (value: number) => void
}

// One pull-lever per axis: the bar can be dragged along the track or tapped straight to a notch, and each
// position's name sits under its notch (staggered on two lines so neighbours never collide).
function SwingPicker({ label, labels, value, disabled, onChange }: SwingPickerProps) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [dragging, setDragging] = useState(false)

  function moveTo(clientX: number) {
    if (!trackRef.current) {
      return
    }
    const position = nearestPosition(trackRef.current, clientX)
    if (position !== value) {
      onChange(position)
    }
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (disabled) {
      return
    }
    // Keeps the drag alive when the finger slides off the track.
    event.currentTarget.setPointerCapture(event.pointerId)
    setDragging(true)
    moveTo(event.clientX)
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (dragging && !disabled) {
      moveTo(event.clientX)
    }
  }

  return (
    <div className={cn(disabled && 'opacity-50')}>
      <span className="mb-2 block text-lg font-medium tracking-wide uppercase">{label}</span>
      <div
        ref={trackRef}
        className="lever-slot"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
      >
        {positions.map(position => (
          <span key={position} className="lever-detent" style={{ left: `${leftPercent(position)}%` }} />
        ))}
        <span className={cn('lever-bar', dragging && 'is-dragging')} style={{ left: `${leftPercent(value)}%` }} />
      </div>
      <div className="relative mt-1.5 h-11">
        {positions.map(position => (
          <button
            key={position}
            type="button"
            aria-pressed={position === value}
            disabled={disabled}
            onClick={() => onChange(position)}
            style={{ left: `${leftPercent(position)}%`, top: position % 2 === 1 ? '1.25rem' : 0 }}
            className={cn(
              'absolute min-h-6 -translate-x-1/2 text-[0.65rem] font-semibold tracking-tight whitespace-nowrap uppercase',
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

// Fills the sheet: switches and levers stacked on a phone, side by side on a wide screen.
export function UnitOptions({ state, disabled, onChange, onClose }: UnitOptionsProps) {
  return (
    <Sheet title="More options" onClose={onClose}>
      <div className="flex min-h-full flex-col gap-x-8 gap-y-2 wide:grid wide:grid-cols-2">
        <div className="flex flex-[3] flex-col">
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
        </div>
        <div className="flex flex-[2] flex-col justify-evenly gap-2 border-t border-line pt-2 wide:border-t-0 wide:pt-0">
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
        </div>
      </div>
    </Sheet>
  )
}
