import { z } from 'zod';

export const createRoomSchema = z.object({
  name: z.string().max(100).optional(),
  isGroup: z.boolean().default(false),
  memberIds: z.array(z.number().int().positive()).min(1)
});