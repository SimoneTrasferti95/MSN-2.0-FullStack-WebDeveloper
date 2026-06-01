import prisma from '../Config/prisma';

const leaveRoom = async (
  userId: number,
  roomId: number
): Promise<void> => {
  const room = await prisma.chatRoom.findUnique({
    where: {
      id: roomId
    },
    include: {
      members: true
    }
  });

  if (!room) {
    throw new Error('Gruppo non trovato');
  }

  const currentMember = room.members.find(
    member => member.userId === userId
  );

  if (!currentMember) {
    throw new Error('Non fai parte del gruppo');
  }

  if (currentMember.role === 'OWNER') {
    const newOwner = room.members.find(
      member =>
        member.userId !== userId &&
        member.leftAt === null
    );

    if (newOwner) {
      await prisma.roomMember.update({
        where: {
          roomId_userId: {
            roomId,
            userId: newOwner.userId
          }
        },
        data: {
          role: 'OWNER'
        }
      });
    }
  }

  await prisma.roomMember.update({
    where: {
      roomId_userId: {
        roomId,
        userId
      }
    },
    data: {
      leftAt: new Date()
    }
  });
};

export default leaveRoom;