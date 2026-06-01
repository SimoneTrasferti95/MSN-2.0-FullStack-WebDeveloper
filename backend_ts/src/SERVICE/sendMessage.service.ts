import prisma from '../Config/prisma';
import safeUserSelect from '../Utils/userSelect';

const sendMessage = async (
  userId: number,
  roomId: string,
  content: string,
  type: string = 'TEXT',
  imageUrl: string | null = null
) => {
  const numericRoomId = Number(roomId);

  const membership = await prisma.roomMember.findUnique({
    where: {
      roomId_userId: {
        roomId: numericRoomId,
        userId,
      },
    },
  });

  if (!membership || membership.leftAt) {
    throw new Error(
      'Non puoi inviare messaggi in questa stanza'
    );
  }

  const message = await prisma.message.create({
    data: {
      userId,
      roomId: numericRoomId,
      content,
      type,
      imageUrl,
    },
    include: {
      sender: {
        select: safeUserSelect,
      },
    },
  });

  return message;
};

export default sendMessage;