import { Request, Response } from 'express';

import {
  getUsers,
  getMyProfile,
  leaveMsn2,
} from '../SERVICE/user.service';

type AuthRequest = Request & {
  user?: {
    id: number;
    email?: string;
    role?: string;
  };
};

export const getUsersController = async (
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

    const users = await getUsers(req.user.id);

    res.status(200).json({
      message: 'Lista utenti recuperata con successo',
      users,
    });
  } catch (error: unknown) {
    res.status(500).json({
      message:
        error instanceof Error
          ? error.message
          : 'Errore recupero utenti',
    });
  }
};

export const getMyProfileController = async (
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

    const user = await getMyProfile(req.user.id);

    res.status(200).json({
      message: 'Profilo recuperato con successo',
      user,
    });
  } catch (error: unknown) {
    res.status(500).json({
      message:
        error instanceof Error
          ? error.message
          : 'Errore recupero profilo',
    });
  }
};

export const leaveMsn2Controller = async (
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

    await leaveMsn2(req.user.id);

    res.status(200).json({
      message:
        'MSN2 conserverà sempre il tuo posto tra noi. Se un giorno vorrai tornare, saremo qui ad aspettarti.',
    });
  } catch (error: unknown) {
    res.status(400).json({
      message:
        error instanceof Error
          ? error.message
          : 'Errore uscita da MSN2',
    });
  }
};