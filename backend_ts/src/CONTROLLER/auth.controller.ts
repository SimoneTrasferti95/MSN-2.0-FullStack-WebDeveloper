import { Request, Response } from 'express';

import {
  registerSchema,
  loginSchema,
  changePasswordSchema,
} from '../validations/auth.validation';

import {
  registerUser,
  loginUser,
  changePassword,
} from '../service/auth.service';

type AuthRequest = Request & {
  user?: {
    id: number;
    email?: string;
    role?: string;
  };
};

export const register = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const validatedData = registerSchema.parse(req.body);

    const user = await registerUser(validatedData);

    res.status(201).json({
      message: 'Utente registrato con successo',
      user,
    });
  } catch (error: unknown) {
    if (error instanceof Error && error.name === 'ZodError') {
      res.status(400).json({
        message: 'Dati non validi',
        errors: 'issues' in error ? error.issues : [],
      });
      return;
    }

    res.status(400).json({
      message:
        error instanceof Error
          ? error.message
          : 'Errore durante la registrazione',
    });
  }
};

export const login = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const validatedData = loginSchema.parse(req.body);

    const result = await loginUser(validatedData);

    res.status(200).json({
      message: 'Login effettuato con successo',
      ...result,
    });
  } catch (error: unknown) {
    if (error instanceof Error && error.name === 'ZodError') {
      res.status(400).json({
        message: 'Dati non validi',
        errors: 'issues' in error ? error.issues : [],
      });
      return;
    }

    res.status(401).json({
      message:
        error instanceof Error
          ? error.message
          : 'Errore durante il login',
    });
  }
};

export const changePasswordController = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        message: 'Utente non autenticato',
      });
      return;
    }

    const validatedData = changePasswordSchema.parse(req.body);

    const user = await changePassword(
      req.user.id,
      validatedData
    );

    res.status(200).json({
      message: 'Password modificata con successo',
      user,
    });
  } catch (error: unknown) {
    if (error instanceof Error && error.name === 'ZodError') {
      res.status(400).json({
        message: 'Dati non validi',
        errors: 'issues' in error ? error.issues : [],
      });
      return;
    }

    res.status(400).json({
      message:
        error instanceof Error
          ? error.message
          : 'Errore durante il cambio password',
    });
  }
};