import { z } from 'zod'

const envSchema = z.object({
  APP_PASSWORD: z.string().min(1).optional(),
  GREE_SCAN_TARGETS: z.array(z.ipv4())
})

function emptyToUndefined(value: string | undefined) {
  return value === '' ? undefined : value
}

function list(value: string | undefined) {
  return (value ?? '')
    .split(',')
    .map(entry => entry.trim())
    .filter(Boolean)
}

export const config = envSchema.parse({
  APP_PASSWORD: emptyToUndefined(process.env.APP_PASSWORD),
  GREE_SCAN_TARGETS: list(process.env.GREE_SCAN_TARGETS)
})
