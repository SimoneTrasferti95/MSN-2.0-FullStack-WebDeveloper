import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().min(2).max(100),

  surname: z.string().min(2).max(100),

  username: z.string().min(3).max(255),

  email: z.string().email().max(255),

  phone: z.string().max(13).optional(),

  address: z.string().max(255).optional(),

  pictureUrl: z.string().max(255).optional()
});

export const loginSchema = z.object({
  email: z.string().email('Email non valida').max(255),

  password: z
    .string()
    .min(6, 'La password deve avere almeno 6 caratteri')
});

export const changePasswordSchema = z.object({
  currentPassword: z
    .string()
    .min(6, 'La password attuale deve avere almeno 6 caratteri'),

  newPassword: z
    .string()
    .min(6, 'La nuova password deve avere almeno 6 caratteri')
});