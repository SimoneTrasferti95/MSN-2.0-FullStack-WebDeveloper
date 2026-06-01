import prisma from '../Config/prisma';

const deleteMessage = async (
  userId: number,
  messageId: string
) => {
  const numericMessageId = Number(messageId);

  const message = await prisma.message.findUnique({
    where: {
      id: numericMessageId,
    },
  });

  if (!message) {
    throw new Error(
      'Messaggio non trovato'
    );
  }

  const membership =
    await prisma.roomMember.findUnique({
      where: {
        roomId_userId: {
          roomId: message.roomId,
          userId,
        },
      },
    });

  if (!membership || membership.leftAt) {
    throw new Error(
      'Accesso negato alla stanza'
    );
  }

  const canDelete =
    message.userId === userId ||
    membership.role === 'OWNER' ||
    membership.role === 'ADMIN';

  if (!canDelete) {
    throw new Error(
      'Non puoi eliminare questo messaggio'
    );
  }

  await prisma.message.delete({
    where: {
      id: numericMessageId,
    },
  });

  return {
    messageId: numericMessageId,
    roomId: message.roomId,
  };
};

export default deleteMessage;