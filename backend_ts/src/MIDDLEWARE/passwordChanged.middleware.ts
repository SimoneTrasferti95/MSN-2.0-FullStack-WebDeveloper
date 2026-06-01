import { Response, NextFunction } from 'express';

import { AuthRequest } from '../Types/auth-request';

const passwordChangedMiddleware = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {
  if (!req.user) {
    res.status(401).json({
      message: 'Utente non autenticato',
    });
    return;
  }

  if (req.user.mustChangePassword) {
    res.status(403).json({
      message:
        'Devi cambiare la password prima di usare questa funzionalità',
    });
    return;
  }

  next();
};

export default passwordChangedMiddleware;