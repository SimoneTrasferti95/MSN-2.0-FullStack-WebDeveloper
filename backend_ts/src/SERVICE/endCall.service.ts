import prisma from '../Config/prisma';

const endCall = async (
  userId: number,
  callId: string
) => {
  const numericCallId = Number(callId);

  const call = await prisma.callSession.findUnique({
    where: {
      id: numericCallId,
    },
    include: {
      room: {
        include: {
          members: true,
        },
      },
    },
  });

  if (!call) {
    throw new Error('Chiamata non trovata');
  }

  const isRoomMember = call.room.members.some(
    (member) =>
      member.userId === userId &&
      member.leftAt === null
  );

  if (!isRoomMember) {
    throw new Error(
      'Non puoi chiudere questa chiamata'
    );
  }

  const now = new Date();

  const updatedCall =
    await prisma.callSession.update({
      where: {
        id: numericCallId,
      },
      data: {
        status: 'ENDED',
        endedAt: now,
        participants: {
          updateMany: {
            where: {
              callId: numericCallId,
              leftAt: null,
            },
            data: {
              leftAt: now,
            },
          },
        },
      },
      include: {
        participants: true,
      },
    });

  return updatedCall;
};

export default endCall;