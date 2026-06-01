import express, { Request, Response } from 'express';

import { sendMail } from '../Utils/mail';

const router = express.Router();

router.get(
  '/test-mail',
  async (
    req: Request,
    res: Response
  ): Promise<void> => {
    try {
      await sendMail({
        to: 'test@example.com',
        subject: 'Test MSN2',
        html: `
          <h1>MSN2 Mail Test</h1>

          <p>Se stai leggendo questa email...</p>

          <strong>MAILTRAP FUNZIONA 🔥</strong>
        `,
      });

      res.json({
        success: true,
        message: 'Email inviata correttamente',
      });

    } catch (error: unknown) {
      console.log('ERRORE MAILTRAP COMPLETO:');
      console.log(error);

      res.status(500).json({
        success: false,
        message: 'Errore invio email',
        error:
          error instanceof Error
            ? error.message
            : 'Errore sconosciuto',
      });
    }
  }
);

export default router;