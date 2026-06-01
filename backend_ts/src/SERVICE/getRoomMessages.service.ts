import { Prisma } from '@prisma/client';

import prisma from '../Config/prisma';
import safeUserSelect from '../Utils/userSelect';

const getRoomMessages = async (
  userId: number,
  roomId: string,
  cursor?: string
) => {
  const numericRoomId = Number(roomId);

  const numericCursor = cursor
    ? Number(cursor)
    : null;

  const membership =
    await prisma.roomMember.findUnique({
      where: {
        roomId_userId: {
          roomId: numericRoomId,
          userId,
        },
      },
    });

  if (!membership || membership.leftAt) {
    throw new Error(
      'Accesso negato a questa stanza'
    );
  }

  const queryOptions: Prisma.MessageFindManyArgs =
    {
      where: {
        roomId: numericRoomId,
      },

      include: {
        sender: {
          select: safeUserSelect,
        },
      },

      orderBy: {
        date: 'desc',
      },

      take: 31,
    };

  if (
    numericCursor &&
    !Number.isNaN(numericCursor)
  ) {
    queryOptions.cursor = {
      id: numericCursor,
    };

    queryOptions.skip = 1;
  }

  const messages =
    await prisma.message.findMany(
      queryOptions
    );

  const hasMore =
    messages.length > 30;

  const slicedMessages =
    hasMore
      ? messages.slice(0, 30)
      : messages;

  return {
    messages:
      slicedMessages.reverse(),

    nextCursor: hasMore
      ? slicedMessages[
          slicedMessages.length - 1
        ].id
      : null,
  };
};

export default getRoomMessages;