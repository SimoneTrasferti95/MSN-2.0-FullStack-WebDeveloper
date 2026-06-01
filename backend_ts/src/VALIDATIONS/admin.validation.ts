import { z } from 'zod';

export const setInitialPasswordSchema = z.object({
  email: z.string().email('Email non valida')
});