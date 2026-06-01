import { Server } from 'socket.io';

import prisma from '../Config/prisma';
import { AuthSocket } from './socket.types';

const onlineUsers = new Map<
  number,
  Set<string>
>();

const setupPresenceSocket = (
  io: Server,
  socket: AuthSocket
): void => {
  if (!socket.user) {
    return;
  }

  const userId = socket.user.id;

  if (!onlineUsers.has(userId)) {
    onlineUsers.set(
      userId,
      new Set<string>()
    );
  }

  onlineUsers
    .get(userId)!
    .add(socket.id);

  prisma.user.update({
    where: {
      id: userId,
    },
    data: {
      status: 'ONLINE',
    },
  })
  .then(() => {
    io.emit(
      'user-status-changed',
      {
        userId,
        status: 'ONLINE',
      }
    );
  })
  .catch(console.error);

  socket.on(
    'set-away',
    async (): Promise<void> => {
      await prisma.user.update({
        where: {
          id: userId,
        },
        data: {
          status: 'AWAY',
        },
      });

      io.emit(
        'user-status-changed',
        {
          userId,
          status: 'AWAY',
        }
      );
    }
  );

  socket.on(
    'set-online',
    async (): Promise<void> => {
      await prisma.user.update({
        where: {
          id: userId,
        },
        data: {
          status: 'ONLINE',
        },
      });

      io.emit(
        'user-status-changed',
        {
          userId,
          status: 'ONLINE',
        }
      );
    }
  );

  socket.on(
    'disconnect',
    async (): Promise<void> => {
      const userSockets =
        onlineUsers.get(userId);

      if (userSockets) {
        userSockets.delete(
          socket.id
        );

        if (
          userSockets.size === 0
        ) {
          onlineUsers.delete(
            userId
          );

          await prisma.user.update({
            where: {
              id: userId,
            },
            data: {
              status:
                'OFFLINE',
            },
          });

          io.emit(
            'user-status-changed',
            {
              userId,
              status:
                'OFFLINE',
            }
          );
        }
      }

      console.log(
        `Utente disconnesso: ${socket.user?.email}`
      );
    }
  );
};

export default setupPresenceSocket;