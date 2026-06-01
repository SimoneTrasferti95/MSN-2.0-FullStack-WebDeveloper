import bcrypt from 'bcrypt';

import prisma from '../Config/prisma';
import generatePassword from '../Utils/generatePassword';
import sanitizeUser from '../Utils/sanitizeUser';
import { sendInitialPasswordEmail } from '../Utils/mail';

type SendInitialPasswordData = {
  email: string;
  name: string;
  temporaryPassword: string;
};

const trySendInitialPasswordEmail = async ({
  email,
  name,
  temporaryPassword,
}: SendInitialPasswordData): Promise<void> => {
  try {
    await sendInitialPasswordEmail({
      to: email,
      name,
      password: temporaryPassword,
    });
  } catch (error: unknown) {
    console.log(
      'Errore invio email:',
      error instanceof Error ? error.message : error
    );
  }
};

export const setInitialPassword = async (email: string) => {
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user || user.deleted) {
    throw new Error('Utente non trovato');
  }

  const temporaryPassword = generatePassword(10);
  const passwordHash = await bcrypt.hash(temporaryPassword, 10);

  const updatedUser = await prisma.user.update({
    where: { email },
    data: {
      passwordHash,
      accountStatus: 'APPROVED',
      approvedAt: new Date(),
      mustChangePassword: true,
    },
  });

  await trySendInitialPasswordEmail({
    email: updatedUser.email,
    name: updatedUser.name,
    temporaryPassword,
  });

  console.log(
    `Password iniziale per ${updatedUser.email}: ${temporaryPassword}`
  );

  return {
    temporaryPassword,
    user: sanitizeUser(updatedUser),
  };
};

export const getPendingUsers = async () => {
  const users = await prisma.user.findMany({
    where: {
      accountStatus: 'PENDING',
      deleted: false,
    },
    orderBy: {
      created: 'desc',
    },
  });

  return users.map(sanitizeUser);
};

export const approveUser = async (
  userId: number,
  adminId: number
) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user || user.deleted) {
    throw new Error('Utente non trovato');
  }

  if (user.accountStatus !== 'PENDING') {
    throw new Error('Utente già gestito');
  }

  const temporaryPassword = generatePassword(10);
  const passwordHash = await bcrypt.hash(temporaryPassword, 10);

  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: {
      passwordHash,
      accountStatus: 'APPROVED',
      approvedAt: new Date(),
      approvedById: adminId,
      mustChangePassword: true,
    },
  });

  await trySendInitialPasswordEmail({
    email: updatedUser.email,
    name: updatedUser.name,
    temporaryPassword,
  });

  console.log(
    `Password iniziale per ${updatedUser.email}: ${temporaryPassword}`
  );

  return {
    temporaryPassword,
    user: sanitizeUser(updatedUser),
  };
};

export const rejectUser = async (userId: number) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user || user.deleted) {
    throw new Error('Utente non trovato');
  }

  if (user.accountStatus !== 'PENDING') {
    throw new Error('Utente già gestito');
  }

  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: {
      accountStatus: 'REJECTED',
    },
  });

  return sanitizeUser(updatedUser);
};