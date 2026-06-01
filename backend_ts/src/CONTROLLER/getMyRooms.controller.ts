import { Request, Response } from 'express';

import getMyRooms from '../SERVICE/getMyRooms.service';

type AuthRequest = Request & {
  user?: {
    id: number;
    email?: string;
    role?: string;
  };
};

const getMyRoomsController = async (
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

    const rooms = await getMyRooms(req.user.id);

    res.status(200).json({
      message: 'Stanze recuperate con successo',
      rooms,
    });

  } catch (error: unknown) {
    res.status(500).json({
      message:
        error instanceof Error
          ? error.message
          : 'Errore recupero stanze',
    });
  }
};

export default getMyRoomsController;