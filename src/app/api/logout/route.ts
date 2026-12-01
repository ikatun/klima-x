import { NextResponse } from 'next/server'

import { SESSION_COOKIE } from '@/server/auth/session-token'

export function POST() {
  const response = NextResponse.json({ ok: true })
  response.cookies.set({ name: SESSION_COOKIE, value: '', maxAge: 0, path: '/' })
  return response
}
