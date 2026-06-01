import { Request, Response } from 'express';

import deleteMessage from '../Service/deleteMessage.service';

type AuthRequest = Request & {
  user?: {
    id: number;
    email?: string;
    role?: string;
  };
};

const deleteMessageController = async (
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

    const result = await deleteMessage(
      req.user.id,
      req.params.messageId
    );

    res.status(200).json({
      message: 'Messaggio eliminato con successo',
      data: result,
    });

  } catch (error: unknown) {
    res.status(400).json({
      message:
        error instanceof Error
          ? error.message
          : 'Errore eliminazione messaggio',
    });
  }
};

export default deleteMessageController;