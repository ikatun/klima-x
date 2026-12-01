import { createSocket } from 'node:dgram'
import { networkInterfaces } from 'node:os'

import { decryptPack, GENERIC_KEY } from '@/server/gree/gree-crypto'

const GREE_PORT = 7000

// What a unit publishes about itself in its reply to a scan; empty strings are common (most units have no name set).
export interface DiscoveredDevice {
  mac: string
  host: string
  name: string
  brand: string
  model: string
  firmware: string
}

function ipToNumber(ip: string) {
  return ip.split('.').reduce((total, part) => total * 256 + Number(part), 0)
}

function numberToIp(value: number) {
  return [24, 16, 8, 0].map(shift => Math.floor(value / 2 ** shift) % 256).join('.')
}

// Every local IPv4 subnet's broadcast address, so discovery works on whatever LAN the server is plugged into.
function broadcastAddresses() {
  const addresses = new Set(['255.255.255.255'])
  for (const entries of Object.values(networkInterfaces())) {
    for (const entry of entries ?? []) {
      if (entry.family !== 'IPv4' || entry.internal) {
        continue
      }
      const address = ipToNumber(entry.address)
      const mask = ipToNumber(entry.netmask)
      addresses.add(numberToIp((address | (~mask >>> 0)) >>> 0))
    }
  }
  return [...addresses]
}

function text(value: unknown) {
  return typeof value === 'string' ? value.trim() : ''
}

function parseDevice(message: Buffer, host: string): DiscoveredDevice | undefined {
  try {
    const envelope = JSON.parse(message.toString('utf8')) as { pack?: unknown }
    if (typeof envelope.pack !== 'string') {
      return undefined
    }
    const pack = decryptPack(envelope.pack, GENERIC_KEY) as Record<string, unknown>
    const mac = text(pack.mac) || text(pack.cid)
    if (pack.t !== 'dev' || !/^[0-9a-f]{12}$/i.test(mac)) {
      return undefined
    }
    return {
      mac: mac.toLowerCase(),
      host,
      name: text(pack.name),
      brand: text(pack.brand),
      model: text(pack.model),
      firmware: text(pack.ver)
    }
  } catch {
    return undefined
  }
}

// extraTargets lets a server that cannot broadcast to the units (e.g. a container on a bridge network) scan given
// addresses or other subnets' broadcast addresses directly.
export function discoverDevices(timeoutMs: number, extraTargets: string[] = []) {
  return new Promise<DiscoveredDevice[]>(resolve => {
    const socket = createSocket('udp4')
    const found = new Map<string, DiscoveredDevice>()
    const finish = () => {
      socket.close()
      resolve([...found.values()])
    }

    socket.on('error', finish)
    socket.on('message', (message, remote) => {
      const device = parseDevice(message, remote.address)
      if (device) {
        found.set(device.mac, device)
      }
    })
    socket.bind(() => {
      socket.setBroadcast(true)
      for (const target of [...broadcastAddresses(), ...extraTargets]) {
        socket.send('{"t":"scan"}', GREE_PORT, target, () => undefined)
      }
      setTimeout(finish, timeoutMs)
    })
  })
}
