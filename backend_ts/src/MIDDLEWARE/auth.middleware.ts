import { Response, NextFunction } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';

import prisma from '../Config/prisma';
import { AuthRequest } from '../TYPES/auth-request';

interface DecodedToken extends JwtPayload {
  userId: number;
}

const authMiddleware = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      res.status(401).json({
        message: 'Token mancante',
      });
      return;
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      res.status(401).json({
        message: 'Token non valido',
      });
      return;
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET as string
    ) as DecodedToken;

    const user = await prisma.user.findUnique({
      where: {
        id: decoded.userId,
      },
    });

    if (!user || user.deleted) {
      res.status(401).json({
        message: 'Utente non autorizzato',
      });
      return;
    }

    req.user = user;

    next();

  } catch {
    res.status(401).json({
      message: 'Token non valido o scaduto',
    });
  }
};

export default authMiddleware;