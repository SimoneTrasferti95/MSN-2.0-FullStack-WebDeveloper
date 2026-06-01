import { Request, Response } from 'express';

import forgotPassword from '../Service/forgotPassword.service';

const forgotPasswordController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { email }: { email?: string } = req.body;

    if (!email) {
      res.status(400).json({
        message: 'Email obbligatoria',
      });
      return;
    }

    await forgotPassword(email);

    res.status(200).json({
      message:
        'Se l’email esiste, riceverai un link per reimpostare la password',
    });

  } catch (error: unknown) {
    res.status(500).json({
      message:
        error instanceof Error
          ? error.message
          : 'Errore recupero password',
    });
  }
};

export default forgotPasswordController;