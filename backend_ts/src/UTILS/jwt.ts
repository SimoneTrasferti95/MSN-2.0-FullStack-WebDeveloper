import jwt from 'jsonwebtoken';
import type { User } from '@prisma/client';

type TokenUser = Pick<User, 'id' | 'email' | 'role'>;

export const generateToken = (user: TokenUser): string => {
  return jwt.sign(
    {
      userId: user.id,
      email: user.email,
      role: user.role
    },
    process.env.JWT_SECRET as string,
    {
      expiresIn: '7d'
    }
  );
};