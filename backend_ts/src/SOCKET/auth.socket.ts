import { Socket } from 'socket.io';
import jwt, { JwtPayload } from 'jsonwebtoken';

import prisma from '../Config/prisma';
import safeUserSelect from '../Utils/userSelect';

interface DecodedToken extends JwtPayload {
  userId: number;
}

interface AuthSocket extends Socket {
  user?: {
    id: number;
    name: string;
    surname: string;
    username: string;
    email: string;
    role: string;
    status: string;
    deleted: boolean;
    mustChangePassword: boolean;
    pictureUrl: string | null;
  };
}

const socketAuth = async (
  socket: AuthSocket,
  next: (err?: Error) => void
): Promise<void> => {
  try {
    const authToken =
      socket.handshake.auth?.token;

    const headerToken =
      socket.handshake.headers
        ?.authorization
        ?.startsWith('Bearer ')
        ? socket.handshake.headers.authorization.split(
            ' '
          )[1]
        : null;

    const token =
      authToken || headerToken;

    if (!token) {
      next(
        new Error(
          'Token mancante'
        )
      );
      return;
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET as string
    ) as DecodedToken;

    const user =
      await prisma.user.findUnique({
        where: {
          id: decoded.userId,
        },
        select: safeUserSelect,
      });

    if (!user || user.deleted) {
      next(
        new Error(
          'Utente non autorizzato'
        )
      );
      return;
    }

    socket.user = user;

    next();

  } catch {
    next(
      new Error(
        'Token non valido'
      )
    );
  }
};

export default socketAuth;