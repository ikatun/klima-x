import type { UnitMode } from '@/types/unit'

export const modeLabels: Record<UnitMode, string> = {
  auto: 'Auto',
  cool: 'Cool',
  dry: 'Dry',
  fan: 'Fan',
  heat: 'Heat'
}

export function fanLabel(speed: number) {
  return speed === 0 ? 'Auto' : String(speed)
}

// Position 1 is full swing; 2-6 are fixed steps across the unit's range, from one side/end to the other.
export const verticalSwingLabels = [
  'Stopped',
  'Swing',
  'Up',
  'Up-middle',
  'Middle',
  'Down-middle',
  'Down'
]
export const horizontalSwingLabels = [
  'Stopped',
  'Swing',
  'Left',
  'Left-middle',
  'Middle',
  'Right-middle',
  'Right'
]
