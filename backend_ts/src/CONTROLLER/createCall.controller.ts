import { Request, Response } from 'express';

import { createCallSchema } from '../Validations/call.validation';
import createCall from '../Service/createCall.service';

type AuthRequest = Request & {
  user?: {
    id: number;
    email?: string;
    role?: string;
  };
};

const createCallController = async (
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

    const validatedData = createCallSchema.parse(req.body);

    const call = await createCall(
      req.user.id,
      req.params.roomId,
      validatedData
    );

    res.status(201).json({
      message: 'Chiamata creata con successo',
      call,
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
          : 'Errore creazione chiamata',
    });
  }
};

export default createCallController;