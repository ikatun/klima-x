import { createHash, timingSafeEqual } from 'node:crypto'

function digest(value: string) {
  return createHash('sha256').update(value).digest()
}

export function isCorrectPassword(candidate: string, password: string) {
  return timingSafeEqual(digest(candidate), digest(password))
}
