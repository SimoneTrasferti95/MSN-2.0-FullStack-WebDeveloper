import { Request, Response } from 'express';

import getMyCalls from '../SERVICE/getMyCalls.service';

type AuthRequest = Request & {
  user?: {
    id: number;
    email?: string;
    role?: string;
  };
};

const getMyCallsController = async (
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

    const calls = await getMyCalls(req.user.id);

    res.status(200).json({
      message: 'Cronologia chiamate recuperata con successo',
      calls,
    });

  } catch (error: unknown) {
    res.status(500).json({
      message:
        error instanceof Error
          ? error.message
          : 'Errore recupero cronologia chiamate',
    });
  }
};

export default getMyCallsController;