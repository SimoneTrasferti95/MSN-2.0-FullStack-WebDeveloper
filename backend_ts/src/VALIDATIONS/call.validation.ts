import { z } from 'zod';

export const createCallSchema = z.object({
  type: z.enum(['AUDIO', 'VIDEO']).default('VIDEO')
})