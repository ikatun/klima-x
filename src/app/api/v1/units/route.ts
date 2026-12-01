import { NextResponse } from 'next/server'

import { apiErrorResponse } from '@/server/api-error-response'
import { readAllUnits } from '@/server/units/unit-registry'

const MAX_AGE_MS = 2000

export async function GET() {
  try {
    return NextResponse.json({ units: await readAllUnits(MAX_AGE_MS) })
  } catch (error) {
    return apiErrorResponse(error)
  }
}
