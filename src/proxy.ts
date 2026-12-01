import { type NextRequest, NextResponse } from 'next/server'

import { isCorrectPassword } from '@/server/auth/is-correct-password'
import { isLoginThrottled, recordLoginFailure } from '@/server/auth/login-throttle'
import { isSecureRequest, sessionCookie } from '@/server/auth/session-cookie'
import { isSessionDueForRenewal, isValidSessionToken, SESSION_COOKIE } from '@/server/auth/session-token'
import { config as appConfig } from '@/server/config'

const publicPaths = ['/login', '/api/login']
const bearerPrefix = 'Bearer '

// Behind the reverse proxy request.url carries the container address, so the public one is rebuilt from headers.
function loginUrl(request: NextRequest) {
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host') ?? request.nextUrl.host
  const protocol = request.headers.get('x-forwarded-proto') ?? request.nextUrl.protocol.replace(':', '')
  return `${protocol}://${host}/login`
}

function bearerToken(request: NextRequest) {
  const header = request.headers.get('authorization')
  return header?.startsWith(bearerPrefix) ? header.slice(bearerPrefix.length) : undefined
}

export function proxy(request: NextRequest) {
  const password = appConfig.APP_PASSWORD
  if (!password) {
    return NextResponse.json({ message: 'APP_PASSWORD nije postavljen.' }, { status: 503 })
  }

  const { pathname } = request.nextUrl
  if (publicPaths.includes(pathname)) {
    return NextResponse.next()
  }

  // Other services on the LAN authenticate with the same password as a bearer token instead of the cookie.
  const bearer = bearerToken(request)
  if (bearer !== undefined) {
    if (isLoginThrottled()) {
      return NextResponse.json({ message: 'Too many attempts. Wait a minute.' }, { status: 429 })
    }
    if (isCorrectPassword(bearer, password)) {
      return NextResponse.next()
    }
    recordLoginFailure()
    return NextResponse.json({ message: 'Incorrect password.' }, { status: 401 })
  }

  const token = request.cookies.get(SESSION_COOKIE)?.value
  if (token && isValidSessionToken(token, password)) {
    const response = NextResponse.next()
    // Rolling session: each visit pushes the expiry out again, so nobody has to log in twice.
    if (isSessionDueForRenewal(token)) {
      response.cookies.set(sessionCookie(password, isSecureRequest(request.headers)))
    }
    return response
  }

  if (pathname.startsWith('/api/')) {
    return NextResponse.json({ message: 'Potrebna je prijava.' }, { status: 401 })
  }
  return NextResponse.redirect(loginUrl(request))
}

// Static assets and the PWA manifest and icons must load without a session (browsers fetch them without cookies).
export const config = {
  matcher: ['/((?!_next/|favicon.ico|manifest.webmanifest|icons/).*)']
}
