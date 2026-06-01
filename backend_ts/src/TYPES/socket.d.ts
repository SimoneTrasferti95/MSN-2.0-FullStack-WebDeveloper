import type { User } from '@prisma/client';

type AuthUser = Pick<
  User,
  'id' | 'email' | 'username' | 'role'
>;

declare module 'socket.io' {
  interface Socket {
    user?: AuthUser;
  }
}

export {};