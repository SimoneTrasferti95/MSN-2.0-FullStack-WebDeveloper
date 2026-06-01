import { Request, Response } from 'express';
import bcrypt from 'bcrypt';

import prisma from '../Config/prisma';
import { setInitialPasswordSchema } from '../VALIDATIONS/admin.validation';

import {
  setInitialPassword,
  getPendingUsers,
  approveUser,
  rejectUser,
} from '../SERVICE/admin.service';

type AuthRequest = Request & {
  user?: {
    id: number;
    email?: string;
    role?: string;
  };
};

export const setInitialPasswordController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const validatedData = setInitialPasswordSchema.parse(req.body);

    const result = await setInitialPassword(validatedData.email);

    res.status(200).json({
      message: 'Password iniziale generata con successo',
      temporaryPassword: result.temporaryPassword,
      user: result.user,
    });
  } catch (error: unknown) {
    if (error instanceof Error && error.name === 'ZodError') {
      res.status(400).json({
        message: 'Dati non validi',
        errors: 'issues' in error ? error.issues : [],
      });
      return;
    }

    res.status(400).json({
      message:
        error instanceof Error
          ? error.message
          : 'Errore generazione password iniziale',
    });
  }
};

export const createUserController = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const {
      name,
      surname,
      username,
      email,
      role,
      initialPassword,
    } = req.body;

    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ email }, { username }],
      },
    });

    if (existingUser) {
      res.status(400).json({
        message: 'Utente già esistente',
      });
      return;
    }

    const passwordHash = await bcrypt.hash(initialPassword, 10);

    const user = await prisma.user.create({
      data: {
        name,
        surname,
        username,
        email,
        role,
        passwordHash,
        accountStatus: 'APPROVED',
        approvedAt: new Date(),
        approvedById: req.user?.id ?? null,
        mustChangePassword: true,
      },
    });

    res.status(201).json({
      message: 'Utente creato con successo',
      user,
    });
  } catch (error: unknown) {
    res.status(500).json({
      message:
        error instanceof Error
          ? error.message
          : 'Errore creazione utente',
    });
  }
};

export const getUsersController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const users = await prisma.user.findMany({
      where: {
        deleted: false,
      },
      orderBy: {
        id: 'asc',
      },
    });

    res.status(200).json({
      message: 'Utenti recuperati con successo',
      users,
    });
  } catch (error: unknown) {
    res.status(500).json({
      message:
        error instanceof Error
          ? error.message
          : 'Errore recupero utenti',
    });
  }
};

export const getPendingUsersController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const users = await getPendingUsers();

    res.status(200).json({
      message: 'Richieste utenti recuperate',
      users,
    });
  } catch (error: unknown) {
    res.status(500).json({
      message:
        error instanceof Error
          ? error.message
          : 'Errore recupero richieste utenti',
    });
  }
};

export const approveUserController = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = Number(req.params.id);

    if (!req.user) {
      res.status(401).json({
        message: 'Utente non autenticato',
      });
      return;
    }

    const result = await approveUser(userId, req.user.id);

    res.status(200).json({
      message: 'Utente approvato con successo',
      temporaryPassword: result.temporaryPassword,
      user: result.user,
    });
  } catch (error: unknown) {
    res.status(400).json({
      message:
        error instanceof Error
          ? error.message
          : 'Errore approvazione utente',
    });
  }
};

export const rejectUserController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const userId = Number(req.params.id);

    const user = await rejectUser(userId);

    res.status(200).json({
      message: 'Utente rifiutato con successo',
      user,
    });
  } catch (error: unknown) {
    res.status(400).json({
      message:
        error instanceof Error
          ? error.message
          : 'Errore rifiuto utente',
    });
  }
};

export const deleteUserController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const userId = Number(req.params.id);

    const user = await prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        deleted: true,
      },
    });

    res.status(200).json({
      message: 'Utente eliminato con successo',
      user,
    });
  } catch (error: unknown) {
    res.status(500).json({
      message:
        error instanceof Error
          ? error.message
          : 'Errore eliminazione utente',
    });
  }
};