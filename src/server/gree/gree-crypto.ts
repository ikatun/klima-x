import { createCipheriv, createDecipheriv } from 'node:crypto'

// Public key every Gree unit accepts for scan and bind; the per-device key comes from the bind reply.
export const GENERIC_KEY = 'a3K8Bx%2r8Y7#xDh'

export function encryptPack(payload: object, key: string) {
  const cipher = createCipheriv('aes-128-ecb', key, null)
  return Buffer.concat([cipher.update(JSON.stringify(payload), 'utf8'), cipher.final()]).toString('base64')
}

export function decryptPack(pack: string, key: string): unknown {
  const decipher = createDecipheriv('aes-128-ecb', key, null)
  decipher.setAutoPadding(false)
  const padded = Buffer.concat([decipher.update(Buffer.from(pack, 'base64')), decipher.final()])
  // Lenient on purpose: some firmware pads with zero bytes instead of strict PKCS7.
  const padding = padded[padded.length - 1]
  const body = padding > 0 && padding <= 16 ? padded.subarray(0, padded.length - padding) : padded
  return JSON.parse(body.toString('utf8').replace(/\0+$/, ''))
}
