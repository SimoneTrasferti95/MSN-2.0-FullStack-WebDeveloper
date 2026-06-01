import { Request, Response } from 'express';
import type { File } from 'express-serve-static-core';

import prisma from '../Config/prisma';

type AuthRequest = Request & {
  user?: {
    id: number;
    email?: string;
    role?: string;
  };
  file?: File;
};

const getBaseUrl = (): string => {
  return process.env.SERVER_URL || 'http://localhost:3000';
};

export const uploadAvatar = async (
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

    if (!req.file) {
      res.status(400).json({
        message: 'Nessun file caricato',
      });
      return;
    }

    const avatarUrl = `${getBaseUrl()}/uploads/${req.file.filename}`;

    const updatedUser = await prisma.user.update({
      where: {
        id: req.user.id,
      },
      data: {
        pictureUrl: avatarUrl,
      },
    });

    res.status(200).json({
      message: 'Avatar aggiornato con successo',
      pictureUrl: updatedUser.pictureUrl,
    });

  } catch (error: unknown) {
    res.status(500).json({
      message:
        error instanceof Error
          ? error.message
          : 'Errore upload avatar',
    });
  }
};

export const uploadChatImage = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({
        message: 'Nessuna immagine caricata',
      });
      return;
    }

    const imageUrl = `${getBaseUrl()}/uploads/${req.file.filename}`;

    res.status(200).json({
      message: 'Immagine caricata con successo',
      imageUrl,
    });

  } catch (error: unknown) {
    res.status(500).json({
      message:
        error instanceof Error
          ? error.message
          : 'Errore upload immagine',
    });
  }
};

export const uploadChatAudio = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({
        message: 'Nessun audio caricato',
      });
      return;
    }

    const audioUrl = `${getBaseUrl()}/uploads/${req.file.filename}`;

    res.status(200).json({
      message: 'Audio caricato con successo',
      audioUrl,
    });

  } catch (error: unknown) {
    res.status(500).json({
      message:
        error instanceof Error
          ? error.message
          : 'Errore upload audio',
    });
  }
};