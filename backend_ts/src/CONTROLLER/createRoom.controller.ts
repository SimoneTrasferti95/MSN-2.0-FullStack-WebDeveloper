import { Request, Response } from 'express';

import { createRoomSchema } from '../Validations/room.validation';
import createRoom from '../Service/createRoom.service';

type AuthRequest = Request & {
  user?: {
    id: number;
    email?: string;
    role?: string;
  };
};

const createRoomController = async (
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

    const validatedData = createRoomSchema.parse(req.body);

    const room = await createRoom(
      req.user.id,
      validatedData
    );

    res.status(201).json({
      message: 'Stanza creata con successo',
      room,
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
          : 'Errore creazione stanza',
    });
  }
};

export default createRoomController;