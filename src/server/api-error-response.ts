import { NextResponse } from 'next/server'
import { ZodError } from 'zod'

import { AppError } from '@/server/app-error'

export function apiErrorResponse(error: unknown) {
  if (error instanceof AppError) {
    return NextResponse.json({ message: error.message }, { status: error.status })
  }
  if (error instanceof ZodError || error instanceof SyntaxError) {
    return NextResponse.json({ message: 'Invalid request data.' }, { status: 400 })
  }
  console.error(error)
  return NextResponse.json({ message: 'Something went wrong. Please try again.' }, { status: 500 })
}
