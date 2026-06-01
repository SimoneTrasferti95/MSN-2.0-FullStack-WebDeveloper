import { Request, Response } from 'express';

import resetPassword from '../SERVICE/resetPassword.service';

const resetPasswordController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const {
      token,
      newPassword,
    }: {
      token?: string;
      newPassword?: string;
    } = req.body;

    if (!token || !newPassword) {
      res.status(400).json({
        message: 'Token e nuova password sono obbligatori',
      });
      return;
    }

    if (newPassword.length < 8) {
      res.status(400).json({
        message: 'La password deve contenere almeno 8 caratteri',
      });
      return;
    }

    await resetPassword(token, newPassword);

    res.status(200).json({
      message: 'Password reimpostata con successo',
    });

  } catch (error: unknown) {
    res.status(400).json({
      message:
        error instanceof Error
          ? error.message
          : 'Errore reset password',
    });
  }
};

export default resetPasswordController;