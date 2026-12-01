export const unitModes = ['auto', 'cool', 'dry', 'fan', 'heat'] as const

export type UnitMode = (typeof unitModes)[number]

export interface UnitState {
  power: boolean
  mode: UnitMode
  targetTemp: number
  roomTemp?: number
  fanSpeed: number
  quiet: boolean
  turbo: boolean
  light: boolean
  health: boolean
  xfan: boolean
  energySaving: boolean
  swingVertical: number
  swingHorizontal: number
}

export type UnitPatch = Partial<Omit<UnitState, 'roomTemp'>>

// What the unit publishes about itself on discovery; optional fields are often left empty by the firmware.
export interface UnitDevice {
  mac: string
  host: string
  name?: string
  brand?: string
  model?: string
  firmware?: string
}

export interface UnitView {
  id: string
  name: string
  device: UnitDevice
  reachable: boolean
  checkedAt: string
  updatedAt?: string
  state?: UnitState
  error?: string
}
