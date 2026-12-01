import { z } from 'zod'

import { maxFanSpeed, maxSwingPosition, maxTargetTemp, minTargetTemp } from '@/lib/unit-limits'
import { unitModes } from '@/types/unit'

export const unitPatchSchema = z
  .object({
    power: z.boolean(),
    mode: z.enum(unitModes),
    targetTemp: z.number().int().min(minTargetTemp).max(maxTargetTemp),
    fanSpeed: z.number().int().min(0).max(maxFanSpeed),
    quiet: z.boolean(),
    turbo: z.boolean(),
    light: z.boolean(),
    health: z.boolean(),
    xfan: z.boolean(),
    energySaving: z.boolean(),
    swingVertical: z.number().int().min(0).max(maxSwingPosition),
    swingHorizontal: z.number().int().min(0).max(maxSwingPosition)
  })
  .partial()
  .strict()
  .refine(patch => Object.keys(patch).length > 0, 'Prazna promjena')
