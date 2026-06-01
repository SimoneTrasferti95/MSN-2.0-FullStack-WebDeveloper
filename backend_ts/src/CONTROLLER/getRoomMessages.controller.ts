import { Request, Response } from 'express';

import getRoomMessages from '../SERVICE/getRoomMessages.service';

type AuthRequest = Request & {
  user?: {
    id: number;
    email?: string;
    role?: string;
  };
};

const getRoomMessagesController = async (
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

    const cursor =
      typeof req.query.cursor === 'string'
        ? req.query.cursor
        : undefined;

    const roomId =
      typeof req.params.roomId === 'string'
        ? req.params.roomId
        : undefined;

    if (!roomId) {
      res.status(400).json({
        message: 'ID stanza non valido',
      });
      return;
    }

    const result = await getRoomMessages(
      req.user.id,
      roomId,
      cursor
    );

    res.status(200).json({
      message: 'Messaggi recuperati con successo',
      ...result,
    });

  } catch (error: unknown) {
    res.status(403).json({
      message:
        error instanceof Error
          ? error.message
          : 'Errore recupero messaggi',
    });
  }
};

export default getRoomMessagesController;