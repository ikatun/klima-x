import { AppError } from '@/server/app-error'
import { config } from '@/server/config'
import { GreeClient } from '@/server/gree/gree-client'
import { discoverDevices, type DiscoveredDevice } from '@/server/gree/gree-discovery'
import { statusColumns, toCommand, toUnitState } from '@/server/units/unit-columns'
import type { UnitPatch, UnitState, UnitView } from '@/types/unit'

const SCAN_TIMEOUT_MS = 2000
// Units keep their DHCP address for long stretches; rescanning now and then picks up new units and moved ones.
const RESCAN_AFTER_MS = 5 * 60_000
// When nothing answered or a unit stopped answering, scan again sooner, but not on every request.
const RETRY_SCAN_AFTER_MS = 15_000
// A unit occasionally misses a UDP poll even though it's fine; only call it unreachable once its last known
// state is older than this, so one dropped poll doesn't flash "unavailable" over an otherwise fresh reading.
const STALE_AFTER_MS = 20_000

interface UnitSession {
  device: DiscoveredDevice
  client: GreeClient
  state?: UnitState
  updatedAt?: number
  checkedAt: number
  error?: string
  refreshing?: Promise<void>
}

interface Registry {
  sessions: Map<string, UnitSession>
  scannedAt: number
  scanning?: Promise<void>
}

// Next dev reloads modules, and routes can be bundled separately: one shared registry keeps one client (and key) per unit.
const holder = globalThis as unknown as { greeRegistry?: Registry }

function registry() {
  holder.greeRegistry ??= { sessions: new Map(), scannedAt: 0 }
  return holder.greeRegistry
}

function scan() {
  const current = registry()
  current.scanning ??= discoverDevices(SCAN_TIMEOUT_MS, config.GREE_SCAN_TARGETS)
    .then(devices => {
      for (const device of devices) {
        const existing = current.sessions.get(device.mac)
        if (!existing) {
          current.sessions.set(device.mac, { device, client: new GreeClient(device.host, device.mac), checkedAt: 0 })
        } else if (existing.device.host !== device.host) {
          existing.client = new GreeClient(device.host, device.mac)
          existing.device = device
        } else {
          existing.device = device
        }
      }
    })
    .finally(() => {
      current.scannedAt = Date.now()
      current.scanning = undefined
    })
  return current.scanning
}

async function ensureScanned() {
  const current = registry()
  const age = Date.now() - current.scannedAt
  const needsRetry = current.sessions.size === 0 || [...current.sessions.values()].some(session => session.error)
  if (age >= RESCAN_AFTER_MS || (needsRetry && age >= RETRY_SCAN_AFTER_MS)) {
    await scan()
  }
}

async function findSession(id: string) {
  await ensureScanned()
  const session = registry().sessions.get(id)
  if (!session) {
    throw new AppError('Unknown unit.', 404)
  }
  return session
}

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

function toView(session: UnitSession): UnitView {
  const { device } = session
  return {
    id: device.mac,
    name: device.name || `${capitalize(device.brand) || 'AC'} ${device.mac.slice(-4).toUpperCase()}`,
    device: {
      mac: device.mac,
      host: device.host,
      name: device.name || undefined,
      brand: device.brand || undefined,
      model: device.model || undefined,
      firmware: device.firmware || undefined
    },
    reachable:
      session.error === undefined ||
      (session.updatedAt !== undefined && Date.now() - session.updatedAt < STALE_AFTER_MS),
    checkedAt: new Date(session.checkedAt).toISOString(),
    updatedAt: session.updatedAt === undefined ? undefined : new Date(session.updatedAt).toISOString(),
    state: session.state,
    error: session.error
  }
}

function refresh(session: UnitSession) {
  session.refreshing ??= session.client
    .readStatus(statusColumns)
    .then(raw => {
      session.state = toUnitState(raw)
      session.updatedAt = Date.now()
      session.error = undefined
    })
    .catch((error: unknown) => {
      session.error = error instanceof Error ? error.message : 'Unit is unavailable'
    })
    .finally(() => {
      session.checkedAt = Date.now()
      session.refreshing = undefined
    })
  return session.refreshing
}

// Cached for maxAgeMs so several open apps and scripts share one query per unit; units dislike being polled hard.
async function readSession(session: UnitSession, maxAgeMs: number) {
  if (Date.now() - session.checkedAt >= maxAgeMs) {
    await refresh(session)
  }
  return toView(session)
}

export async function readUnit(id: string, maxAgeMs: number) {
  return readSession(await findSession(id), maxAgeMs)
}

export async function readAllUnits(maxAgeMs: number) {
  await ensureScanned()
  return Promise.all([...registry().sessions.values()].map(session => readSession(session, maxAgeMs)))
}

export async function updateUnit(id: string, patch: UnitPatch) {
  const session = await findSession(id)
  try {
    await session.client.sendCommand(toCommand(patch))
  } catch (error) {
    throw new AppError(error instanceof Error ? error.message : 'The unit did not accept the command.', 502)
  }
  // A read that was already running may predate the command, so wait it out before the confirming read.
  await session.refreshing
  await refresh(session)
  return toView(session)
}
