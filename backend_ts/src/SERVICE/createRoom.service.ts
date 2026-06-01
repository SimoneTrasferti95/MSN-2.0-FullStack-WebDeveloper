import prisma from '../Config/prisma';
import safeUserSelect from '../Utils/userSelect';

type CreateRoomData = {
  name?: string;
  isGroup: boolean;
  memberIds: number[];
};

const createRoom = async (
  creatorId: number,
  data: CreateRoomData
) => {
  const allMemberIds = [
    ...new Set([
      creatorId,
      ...data.memberIds,
    ]),
  ];

  if (!data.isGroup && allMemberIds.length !== 2) {
    throw new Error(
      'Una chat singola deve avere esattamente 2 utenti'
    );
  }

  if (data.isGroup && allMemberIds.length < 3) {
    throw new Error(
      'Un gruppo deve avere almeno 3 utenti'
    );
  }

  if (!data.isGroup) {
    const directKey = allMemberIds
      .sort((a, b) => a - b)
      .join('-');

    const existingRoom =
      await prisma.chatRoom.findUnique({
        where: {
          directKey,
        },
        include: {
          members: {
            include: {
              user: {
                select: safeUserSelect,
              },
            },
          },
        },
      });

    if (existingRoom) {
      return existingRoom;
    }

    return prisma.chatRoom.create({
      data: {
        name: null,
        isGroup: false,
        directKey,
        members: {
          create: allMemberIds.map((userId) => ({
            userId,
            role:
              userId === creatorId
                ? 'OWNER'
                : 'MEMBER',
          })),
        },
      },
      include: {
        members: {
          include: {
            user: {
              select: safeUserSelect,
            },
          },
        },
      },
    });
  }

  return prisma.chatRoom.create({
    data: {
      name: data.name ?? null,
      isGroup: true,
      directKey: null,
      members: {
        create: allMemberIds.map((userId) => ({
          userId,
          role:
            userId === creatorId
              ? 'OWNER'
              : 'MEMBER',
        })),
      },
    },
    include: {
      members: {
        include: {
          user: {
            select: safeUserSelect,
          },
        },
      },
    },
  });
};

export default createRoom;