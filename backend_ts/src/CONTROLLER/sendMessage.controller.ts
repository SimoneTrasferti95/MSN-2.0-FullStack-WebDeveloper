import { Request, Response } from 'express';

import { sendMessageSchema } from '../VALIDATIONS/message.validation';
import sendMessage from '../SERVICE/sendMessage.service';

type AuthRequest = Request & {
  user?: {
    id: number;
    email?: string;
    role?: string;
  };
};

const sendMessageController = async (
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

    const validatedData = sendMessageSchema.parse(req.body);

    const message = await sendMessage(
      req.user.id,
      Array.isArray(req.params.roomId) ? req.params.roomId[0] : req.params.roomId,
      validatedData.content
    );

    res.status(201).json({
      message: 'Messaggio inviato con successo',
      data: message,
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
          : 'Errore invio messaggio',
    });
  }
};

export default sendMessageController;