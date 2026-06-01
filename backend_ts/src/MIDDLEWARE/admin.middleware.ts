import { Request, Response, NextFunction } from 'express';

type AuthRequest = Request & {
  user?: {
    id: number;
    email?: string;
    role?: string;
  };
};

const adminMiddleware = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {
  if (!req.user || req.user.role !== 'ADMIN') {
    res.status(403).json({
      message: 'Accesso riservato agli amministratori',
    });
    return;
  }

  next();
};

export default adminMiddleware;