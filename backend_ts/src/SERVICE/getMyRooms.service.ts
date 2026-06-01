import prisma from '../Config/prisma';
import safeUserSelect from '../Utils/userSelect';

const getMyRooms = async (
  userId: number
) => {
  const rooms = await prisma.chatRoom.findMany({
    where: {
      members: {
        some: {
          userId,
          leftAt: null,
        },
      },
    },
    include: {
      members: {
        where: {
          leftAt: null,
        },
        include: {
          user: {
            select: safeUserSelect,
          },
        },
      },
      messages: {
        orderBy: {
          date: 'desc',
        },
        take: 1,
        include: {
          sender: {
            select: safeUserSelect,
          },
        },
      },
    },
    orderBy: {
      created: 'desc',
    },
  });

  return rooms.map((room) => ({
    ...room,
    lastMessage:
      room.messages[0] ?? null,
    messages: undefined,
  }));
};

export default getMyRooms;