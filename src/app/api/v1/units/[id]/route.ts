import { NextResponse } from 'next/server'

import { apiErrorResponse } from '@/server/api-error-response'
import { unitPatchSchema } from '@/server/units/unit-patch-schema'
import { readUnit, updateUnit } from '@/server/units/unit-registry'

const MAX_AGE_MS = 2000

export async function GET(_request: Request, context: RouteContext<'/api/v1/units/[id]'>) {
  try {
    const { id } = await context.params
    return NextResponse.json(await readUnit(id, MAX_AGE_MS))
  } catch (error) {
    return apiErrorResponse(error)
  }
}

export async function PATCH(request: Request, context: RouteContext<'/api/v1/units/[id]'>) {
  try {
    const { id } = await context.params
    const patch = unitPatchSchema.parse(await request.json())
    return NextResponse.json(await updateUnit(id, patch))
  } catch (error) {
    return apiErrorResponse(error)
  }
}
