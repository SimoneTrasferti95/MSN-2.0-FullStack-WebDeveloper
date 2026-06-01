import prisma from '../Config/prisma';
import safeUserSelect from '../Utils/userSelect';

const updateMessage = async (
  userId: number,
  messageId: string,
  content: string
) => {
  const numericMessageId = Number(messageId);

  const message = await prisma.message.findUnique({
    where: {
      id: numericMessageId,
    },
  });

  if (!message) {
    throw new Error('Messaggio non trovato');
  }

  if (message.userId !== userId) {
    throw new Error('Puoi modificare solo i tuoi messaggi');
  }

  const updatedMessage = await prisma.message.update({
    where: {
      id: numericMessageId,
    },
    data: {
      content,
    },
    include: {
      sender: {
        select: safeUserSelect,
      },
    },
  });

  return updatedMessage;
};

export default updateMessage;