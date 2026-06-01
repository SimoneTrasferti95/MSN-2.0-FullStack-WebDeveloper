import { Request, Response } from 'express';

import endCall from '../Service/endCall.service';

type AuthRequest = Request & {
  user?: {
    id: number;
    email?: string;
    role?: string;
  };
};

const endCallController = async (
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

    const call = await endCall(
      req.user.id,
      req.params.callId
    );

    res.status(200).json({
      message: 'Chiamata terminata con successo',
      call,
    });

  } catch (error: unknown) {
    res.status(400).json({
      message:
        error instanceof Error
          ? error.message
          : 'Errore chiusura chiamata',
    });
  }
};

export default endCallController;