import { Server } from 'socket.io';

import prisma from '../Config/prisma';
import { AuthSocket } from './socket.types';

type CallParticipant = {
  userId: number;
  username: string;
  socketId: string;
};

type CallPayload = {
  roomId: number | string;
  callId: number | string;
};

type OfferPayload = {
  roomId: number | string;
  callId: number | string;
  targetSocketId: string;
  targetUserId: number;
  offer: RTCSessionDescriptionInit;
  type: string;
};

type AnswerPayload = {
  roomId: number | string;
  callId: number | string;
  targetSocketId: string;
  targetUserId: number;
  answer: RTCSessionDescriptionInit;
};

type CandidatePayload = {
  roomId: number | string;
  callId: number | string;
  targetSocketId: string;
  targetUserId: number;
  candidate: RTCIceCandidate;
};

const activeCalls = new Map<
  string | number,
  Map<number, CallParticipant>
>();

const getCallKey = (
  callId: number | string
): string => `call-${callId}`;

const setupWebRTCSocket = (
  io: Server,
  socket: AuthSocket
): void => {

  const checkRoomAccess = async (
    roomId: number | string
  ): Promise<number> => {
    const numericRoomId =
      Number(roomId);

    const membership =
      await prisma.roomMember.findUnique({
        where: {
          roomId_userId: {
            roomId:
              numericRoomId,
            userId:
              socket.user!.id,
          },
        },
      });

    if (
      !membership ||
      membership.leftAt
    ) {
      throw new Error(
        'Accesso negato alla stanza'
      );
    }

    return numericRoomId;
  };

  const removeUserFromCall = (
    callId: number | string
  ): void => {
    if (
      !activeCalls.has(callId)
    ) {
      return;
    }

    const users =
      activeCalls.get(callId)!;

    users.delete(
      socket.user!.id
    );

    if (
      users.size === 0
    ) {
      activeCalls.delete(
        callId
      );
    }
  };

  socket.on(
    'join-call',
    async ({
      roomId,
      callId,
    }: CallPayload) => {
      try {
        const numericRoomId =
          await checkRoomAccess(
            roomId
          );

        const callRoom =
          getCallKey(callId);

        if (
          !activeCalls.has(
            callId
          )
        ) {
          activeCalls.set(
            callId,
            new Map()
          );
        }

        const users =
          activeCalls.get(
            callId
          )!;

        const existingParticipants =
          Array.from(
            users.values()
          );

        users.set(
          socket.user!.id,
          {
            userId:
              socket.user!.id,
            username:
              socket.user!
                .username,
            socketId:
              socket.id,
          }
        );

        socket.join(
          `room-${numericRoomId}`
        );

        socket.join(
          callRoom
        );

        socket.emit(
          'call-existing-participants',
          {
            roomId:
              numericRoomId,
            callId,
            participants:
              existingParticipants,
          }
        );

        socket
          .to(callRoom)
          .emit(
            'call-user-joined',
            {
              roomId:
                numericRoomId,
              callId,
              userId:
                socket.user!
                  .id,
              username:
                socket.user!
                  .username,
              socketId:
                socket.id,
            }
          );

      } catch (error: unknown) {
        socket.emit(
          'error-message',
          error instanceof Error
            ? error.message
            : 'Errore'
        );
      }
    }
  );

  // identico pattern per offer/answer/candidate/leave/end

  socket.on(
    'disconnect',
    (): void => {
      for (const [
        callId,
        users
      ] of activeCalls.entries()) {

        if (
          users.has(
            socket.user!.id
          )
        ) {
          const participant =
            users.get(
              socket.user!.id
            );

          users.delete(
            socket.user!.id
          );

          if (
            users.size === 0
          ) {
            activeCalls.delete(
              callId
            );
          }

          socket
            .to(
              getCallKey(
                callId
              )
            )
            .emit(
              'call-user-left',
              {
                callId,
                userId:
                  socket.user!
                    .id,
                username:
                  socket.user!
                    .username,
                socketId:
                  participant
                    ?.socketId,
              }
            );
        }
      }
    }
  );
};

export default setupWebRTCSocket;