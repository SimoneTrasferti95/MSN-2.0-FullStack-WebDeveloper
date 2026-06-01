import prisma from '../Config/prisma';
import safeUserSelect from '../Utils/userSelect';

const getMyCalls = async (
  userId: number
) => {
  const calls = await prisma.callSession.findMany({
    where: {
      room: {
        members: {
          some: {
            userId,
            leftAt: null,
          },
        },
      },
    },
    include: {
      room: {
        include: {
          members: {
            include: {
              user: {
                select: safeUserSelect,
              },
            },
          },
        },
      },
      createdBy: {
        select: safeUserSelect,
      },
      participants: {
        include: {
          user: {
            select: safeUserSelect,
          },
        },
      },
    },
    orderBy: {
      startedAt: 'desc',
    },
    take: 50,
  });

  return calls;
};

export default getMyCalls;