import { createSessionToken, SESSION_COOKIE, SESSION_MAX_AGE_SECONDS } from '@/server/auth/session-token'

export function isSecureRequest(headers: Headers) {
  return headers.get('x-forwarded-proto') === 'https'
}

export function sessionCookie(password: string, secure: boolean) {
  return {
    name: SESSION_COOKIE,
    value: createSessionToken(password),
    httpOnly: true,
    sameSite: 'lax' as const,
    secure,
    maxAge: SESSION_MAX_AGE_SECONDS,
    path: '/'
  }
}
