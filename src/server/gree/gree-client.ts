import { GENERIC_KEY } from '@/server/gree/gree-crypto'
import { GreeError } from '@/server/gree/gree-error'
import { exchange } from '@/server/gree/gree-transport'

const REPLY_TIMEOUT_MS = 1500
const ATTEMPTS = 3

export class GreeClient {
  private readonly host: string
  private readonly mac: string
  private key: string | undefined
  private queue: Promise<unknown> = Promise.resolve()

  constructor(host: string, mac: string) {
    this.host = host
    this.mac = mac
  }

  readStatus(columns: readonly string[]) {
    return this.enqueue(async () => {
      const reply = await this.send({ cols: columns, mac: this.mac, t: 'status' })
      const names = reply.cols
      const values = reply.dat
      if (!Array.isArray(names) || !Array.isArray(values)) {
        throw new GreeError('protocol', 'The unit did not return its state')
      }
      return Object.fromEntries(names.map((name, index) => [String(name), Number(values[index])]))
    })
  }

  sendCommand(values: Record<string, number>) {
    return this.enqueue(async () => {
      const reply = await this.send({ opt: Object.keys(values), p: Object.values(values), t: 'cmd' })
      if (reply.r !== 200) {
        throw new GreeError('rejected', `The unit rejected the command (${String(reply.r)})`)
      }
    })
  }

  // The units drop replies when asked in parallel, so every call to one unit runs strictly one after another.
  private enqueue<T>(task: () => Promise<T>) {
    const result = this.queue.then(task)
    this.queue = result.catch(() => undefined)
    return result
  }

  private async send(payload: object) {
    let lastError: unknown
    for (let attempt = 1; attempt <= ATTEMPTS; attempt += 1) {
      try {
        const key = this.key ?? (await this.bind())
        return await exchange({
          host: this.host,
          mac: this.mac,
          key,
          payload,
          isBind: false,
          timeoutMs: REPLY_TIMEOUT_MS
        })
      } catch (error) {
        lastError = error
        // A rebooted unit hands out a new key, so a failed attempt rebinds before the next one.
        this.key = undefined
      }
    }
    throw lastError
  }

  private async bind() {
    const reply = await exchange({
      host: this.host,
      mac: this.mac,
      key: GENERIC_KEY,
      payload: { mac: this.mac, t: 'bind', uid: 0 },
      isBind: true,
      timeoutMs: REPLY_TIMEOUT_MS
    })
    if (reply.t !== 'bindok' || typeof reply.key !== 'string') {
      throw new GreeError('protocol', 'The unit did not accept the connection')
    }
    this.key = reply.key
    return reply.key
  }
}
