import { unitModes, type UnitPatch, type UnitState } from '@/types/unit'

// One batch query of these works reliably; many single-column queries make the units drop replies.
export const statusColumns = [
  'Pow',
  'Mod',
  'SetTem',
  'TemUn',
  'TemSen',
  'WdSpd',
  'Tur',
  'Quiet',
  'SwUpDn',
  'SwingLfRig',
  'Lig',
  'SvSt',
  'Blo',
  'Health'
] as const

// The sensor reports room temperature with a +40 offset (a reading of 52 means 12 °C).
const ROOM_TEMP_OFFSET = 40

function isSet(value: number | undefined) {
  return value !== undefined && value !== 0
}

function flag(value: boolean) {
  return value ? 1 : 0
}

export function toUnitState(raw: Record<string, number>): UnitState {
  return {
    power: raw.Pow === 1,
    mode: unitModes[raw.Mod] ?? 'auto',
    targetTemp: raw.SetTem,
    roomTemp: Number.isFinite(raw.TemSen) ? raw.TemSen - ROOM_TEMP_OFFSET : undefined,
    fanSpeed: raw.WdSpd,
    quiet: isSet(raw.Quiet),
    turbo: isSet(raw.Tur),
    light: isSet(raw.Lig),
    health: isSet(raw.Health),
    xfan: isSet(raw.Blo),
    energySaving: isSet(raw.SvSt),
    swingVertical: raw.SwUpDn,
    swingHorizontal: raw.SwingLfRig
  }
}

export function toCommand(patch: UnitPatch) {
  const command: Record<string, number> = {}
  if (patch.power !== undefined) {
    command.Pow = flag(patch.power)
  }
  if (patch.mode !== undefined) {
    command.Mod = unitModes.indexOf(patch.mode)
  }
  if (patch.targetTemp !== undefined) {
    command.TemUn = 0
    command.SetTem = patch.targetTemp
  }
  if (patch.fanSpeed !== undefined) {
    command.WdSpd = patch.fanSpeed
  }
  if (patch.quiet !== undefined) {
    command.Quiet = flag(patch.quiet)
  }
  if (patch.turbo !== undefined) {
    command.Tur = flag(patch.turbo)
  }
  if (patch.light !== undefined) {
    command.Lig = flag(patch.light)
  }
  if (patch.health !== undefined) {
    command.Health = flag(patch.health)
  }
  if (patch.xfan !== undefined) {
    command.Blo = flag(patch.xfan)
  }
  if (patch.energySaving !== undefined) {
    command.SvSt = flag(patch.energySaving)
  }
  if (patch.swingVertical !== undefined) {
    command.SwUpDn = patch.swingVertical
  }
  if (patch.swingHorizontal !== undefined) {
    command.SwingLfRig = patch.swingHorizontal
  }
  return command
}
