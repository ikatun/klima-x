import { createSocket } from 'node:dgram'

import { decryptPack, encryptPack } from '@/server/gree/gree-crypto'
import { GreeError } from '@/server/gree/gree-error'

const GREE_PORT = 7000

interface ExchangeOptions {
  host: string
  mac: string
  key: string
  payload: object
  isBind: boolean
  timeoutMs: number
}

function parseReply(message: Buffer, key: string) {
  const envelope = JSON.parse(message.toString('utf8')) as { pack?: unknown }
  if (typeof envelope.pack !== 'string') {
    throw new GreeError('protocol', "The unit's response has no encrypted payload")
  }
  const reply = decryptPack(envelope.pack, key)
  if (typeof reply !== 'object' || reply === null) {
    throw new GreeError('protocol', 'The unit sent an unreadable response')
  }
  return reply as Record<string, unknown>
}

export function exchange({ host, mac, key, payload, isBind, timeoutMs }: ExchangeOptions) {
  return new Promise<Record<string, unknown>>((resolve, reject) => {
    const socket = createSocket('udp4')
    let settled = false

    function settle(action: () => void) {
      if (settled) {
        return
      }
      settled = true
      clearTimeout(timer)
      socket.close()
      action()
    }

    const timer = setTimeout(
      () => settle(() => reject(new GreeError('timeout', `No response from ${host}`))),
      timeoutMs
    )

    socket.on('error', error => settle(() => reject(new GreeError('network', error.message))))
    socket.on('message', (message, remote) => {
      if (remote.address !== host) {
        return
      }
      settle(() => {
        try {
          resolve(parseReply(message, key))
        } catch (error) {
          reject(error instanceof GreeError ? error : new GreeError('protocol', 'The unit sent an unreadable response'))
        }
      })
    })

    const envelope = { cid: 'app', i: isBind ? 1 : 0, t: 'pack', uid: 0, tcid: mac, pack: encryptPack(payload, key) }
    socket.send(JSON.stringify(envelope), GREE_PORT, host, error => {
      if (error) {
        settle(() => reject(new GreeError('network', error.message)))
      }
    })
  })
}
