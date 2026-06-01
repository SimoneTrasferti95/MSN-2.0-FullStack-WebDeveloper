import prisma from '../Config/prisma';
import safeUserSelect from '../Utils/userSelect';

type CreateCallData = {
  type: string;
};

const createCall = async (
  userId: number,
  roomId: string,
  data: CreateCallData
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
    throw new Error('Non puoi avviare chiamate in questa stanza');
  }

  const call = await prisma.callSession.create({
    data: {
      roomId: numericRoomId,
      createdById: userId,
      type: data.type,
      status: 'ONGOING',
      participants: {
        create: {
          userId,
        },
      },
    },
    include: {
      room: true,
      createdBy: {
        select: safeUserSelect,
      },
      participants: true,
    },
  });

  return call;
};

export default createCall;