import { z } from 'zod'

export const audienceSchema = z.object({
  name: z.string().min(2).max(100),
  regions: z.array(z.number().int().positive()).default([]),
  interests: z.array(z.number().int().positive()).default([]),
  demographics: z.array(z.number().int().positive()).default([]),
  devices: z.array(z.number().int().positive()).default([]),
  expand_reach: z.boolean().default(false),
})
