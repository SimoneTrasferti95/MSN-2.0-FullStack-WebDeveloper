import { Server, Socket } from 'socket.io';

import prisma from '../Config/prisma';
import sendMessage from '../SERVICE/sendMessage.service';

interface AuthUser {
  id: string | number;
  role: string;
  username: string;
  email: string;
}

interface AuthSocket extends Socket {
  user?: AuthUser;
}

type MessagePayload = {
  roomId: number | string;
  content: string;
  type?: string;
  imageUrl?: string | null;
};

type RoomPayload = {
  roomId: number | string;
};

const setupChatSocket = (
  io: Server,
  socket: AuthSocket
): void => {

  socket.on(
    'join-room',
    async (roomId: number | string) => {
      try {
        const numericRoomId = Number(roomId);

        const membership =
          await prisma.roomMember.findUnique({
            where: {
              roomId_userId: {
                roomId: numericRoomId,
                userId: socket.user!.id,
              },
            },
          });

        if (!membership || membership.leftAt) {
          socket.emit(
            'error-message',
            'Accesso negato alla stanza'
          );
          return;
        }

        socket.join(
          `room-${numericRoomId}`
        );

        await prisma.message.updateMany({
          where: {
            roomId: numericRoomId,
            userId: {
              not: socket.user!.id,
            },
            status: 'SENT',
          },
          data: {
            status: 'DELIVERED',
          },
        });

        socket.emit(
          'joined-room',
          {
            roomId: numericRoomId,
            message:
              'Entrato nella stanza',
          }
        );

        io.to(
          `room-${numericRoomId}`
        ).emit(
          'messages-delivered',
          {
            roomId: numericRoomId,
            userId: socket.user!.id,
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

  socket.on(
    'send-message',
    async ({
      roomId,
      content,
      type = 'TEXT',
      imageUrl = null,
    }: MessagePayload) => {
      try {
        const message =
          await sendMessage(
            socket.user!.id,
            String(roomId),
            content,
            type,
            imageUrl
          );

        io.to(
          `room-${Number(roomId)}`
        ).emit(
          'new-message',
          message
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

  socket.on(
    'mark-room-read',
    async ({
      roomId,
    }: RoomPayload) => {
      try {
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

        if (!membership || membership.leftAt) {
          socket.emit(
            'error-message',
            'Accesso negato alla stanza'
          );
          return;
        }

        await prisma.message.updateMany({
          where: {
            roomId: numericRoomId,
            userId: {
              not:
                socket.user!.id,
            },
            status: {
              in: [
                'SENT',
                'DELIVERED',
              ],
            },
          },
          data: {
            status: 'READ',
          },
        });

        await prisma.roomMember.update({
          where: {
            roomId_userId: {
              roomId:
                numericRoomId,
              userId:
                socket.user!.id,
            },
          },
          data: {
            lastReadAt:
              new Date(),
          },
        });

        io.to(
          `room-${numericRoomId}`
        ).emit(
          'messages-read',
          {
            roomId:
              numericRoomId,
            userId:
              socket.user!.id,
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
};

export default setupChatSocket;