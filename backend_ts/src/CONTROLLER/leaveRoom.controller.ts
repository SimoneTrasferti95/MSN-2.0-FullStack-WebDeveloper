import { Request, Response } from 'express';

import leaveRoom from '../SERVICE/leaveRoom.service';

type AuthRequest = Request & {
  user?: {
    id: number;
    email?: string;
    role?: string;
  };
};

const leaveRoomController = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        message: 'Utente non autenticato'
      });
      return;
    }

    const roomId = Number(req.params.roomId);

    if (Number.isNaN(roomId)) {
      res.status(400).json({
        message: 'ID stanza non valido'
      });
      return;
    }

    await leaveRoom(req.user.id, roomId);

    res.status(200).json({
      message: 'Hai abbandonato il gruppo'
    });
  } catch (error: unknown) {
    res.status(400).json({
      message:
        error instanceof Error
          ? error.message
          : 'Errore uscita dal gruppo'
    });
  }
};

export default leaveRoomController;