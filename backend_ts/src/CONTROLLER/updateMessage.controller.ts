import { Request, Response } from 'express';

import { updateMessageSchema } from '../VALIDATIONS/message.validation';
import updateMessage from '../SERVICE/updateMessage.service';

type AuthRequest = Request & {
  user?: {
    id: number;
    email?: string;
    role?: string;
  };
};

const updateMessageController = async (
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

    const validatedData = updateMessageSchema.parse(req.body);

    const messageId = Array.isArray(req.params.messageId)
      ? req.params.messageId[0]
      : req.params.messageId;

    const message = await updateMessage(
      req.user.id,
      messageId,
      validatedData.content
    );

    res.status(200).json({
      message: 'Messaggio modificato con successo',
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
          : 'Errore modifica messaggio',
    });
  }
};

export default updateMessageController;