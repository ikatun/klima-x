import { createHmac, timingSafeEqual } from 'node:crypto'

export const SESSION_COOKIE = 'gree_session'
// Browsers cap cookie lifetime at about 400 days; the cookie is renewed on use, so active browsers stay signed in.
export const SESSION_MAX_AGE_SECONDS = 400 * 24 * 3600
const RENEW_AFTER_SECONDS = 24 * 3600

// The signing key is derived from the password, so changing the password signs everyone out.
function sign(payload: string, password: string) {
  return createHmac('sha256', `gree-ac-control:${password}`).update(payload).digest('hex')
}

export function createSessionToken(password: string, now = Date.now()) {
  const expires = String(now + SESSION_MAX_AGE_SECONDS * 1000)
  return `${expires}.${sign(expires, password)}`
}

export function isValidSessionToken(token: string | undefined, password: string, now = Date.now()) {
  if (!token) {
    return false
  }
  const [expires, signature] = token.split('.')
  if (!expires || !signature || Number(expires) < now) {
    return false
  }
  const expected = Buffer.from(sign(expires, password))
  const actual = Buffer.from(signature)
  return actual.length === expected.length && timingSafeEqual(actual, expected)
}

// Call only for a token that already passed isValidSessionToken.
export function isSessionDueForRenewal(token: string, now = Date.now()) {
  const remainingSeconds = (Number(token.split('.')[0]) - now) / 1000
  return remainingSeconds < SESSION_MAX_AGE_SECONDS - RENEW_AFTER_SECONDS
}
