import { NextResponse } from 'next/server'
import { z } from 'zod'

import { apiErrorResponse } from '@/server/api-error-response'
import { AppError } from '@/server/app-error'
import { isCorrectPassword } from '@/server/auth/is-correct-password'
import { clearLoginFailures, isLoginThrottled, recordLoginFailure } from '@/server/auth/login-throttle'
import { isSecureRequest, sessionCookie } from '@/server/auth/session-cookie'
import { config } from '@/server/config'

const loginSchema = z.object({ password: z.string().min(1).max(200) })

export async function POST(request: Request) {
  try {
    const { password } = loginSchema.parse(await request.json())
    const expected = config.APP_PASSWORD
    if (!expected) {
      throw new AppError('APP_PASSWORD is not configured.', 503)
    }

    if (isLoginThrottled()) {
      throw new AppError('Too many attempts. Wait a minute and try again.', 429)
    }
    if (!isCorrectPassword(password, expected)) {
      recordLoginFailure()
      throw new AppError('Incorrect password.', 401)
    }

    clearLoginFailures()
    const response = NextResponse.json({ ok: true })
    response.cookies.set(sessionCookie(expected, isSecureRequest(request.headers)))
    return response
  } catch (error) {
    return apiErrorResponse(error)
  }
}
