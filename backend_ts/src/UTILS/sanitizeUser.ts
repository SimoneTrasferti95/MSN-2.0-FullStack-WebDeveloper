import type { User } from '@prisma/client';

const sanitizeUser = (
  user: User | null
): Omit<
  User,
  'passwordHash' | 'passwordResetToken' | 'passwordResetExpires'
> | null => {
  if (!user) return null;

  const {
    passwordHash,
    passwordResetToken,
    passwordResetExpires,
    ...safeUser
  } = user;

  return safeUser;
};

export default sanitizeUser;