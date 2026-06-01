import prisma from '../Config/prisma';
import sanitizeUser from '../UTILS/sanitizeUser';

export const getUsers = async (
  loggedUserId: number
) => {
  const users = await prisma.user.findMany({
    where: {
      deleted: false,
      NOT: {
        id: loggedUserId,
      },
    },
    orderBy: {
      username: 'asc',
    },
  });

  return users.map(sanitizeUser);
};

export const getMyProfile = async (
  userId: number
) => {
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
  });

  if (!user) {
    throw new Error(
      'Utente non trovato'
    );
  }

  return sanitizeUser(user);
};

export const leaveMsn2 = async (
  userId: number
): Promise<boolean> => {
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
  });

  if (!user || user.deleted) {
    throw new Error(
      'Utente non trovato'
    );
  }

  const now = new Date();

  await prisma.user.update({
    where: {
      id: userId,
    },
    data: {
      deleted: true,
      status: 'OFFLINE',
    },
  });

  await prisma.roomMember.updateMany({
    where: {
      userId,
      leftAt: null,
    },
    data: {
      leftAt: now,
    },
  });

  return true;
};

