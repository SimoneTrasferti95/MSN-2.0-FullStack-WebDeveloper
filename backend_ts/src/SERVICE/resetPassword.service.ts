import bcrypt from 'bcrypt';

import prisma from '../Config/prisma';
import { sendWelcomeEmail } from '../Utils/mail';

const resetPassword = async (
  token: string,
  newPassword: string
): Promise<boolean> => {
  const user = await prisma.user.findFirst({
    where: {
      resetToken: token,
      resetTokenExpires: {
        gt: new Date(),
      },
      deleted: false,
    },
  });

  if (!user) {
    throw new Error('Token non valido o scaduto');
  }

  const passwordHash = await bcrypt.hash(
    newPassword,
    10
  );

  await prisma.user.update({
    where: {
      id: user.id,
    },
    data: {
      passwordHash,
      mustChangePassword: false,
      resetToken: null,
      resetTokenExpires: null,
    },
  });

  await sendWelcomeEmail({
    to: user.email,
    name: user.name,
  });

  return true;
};

export default resetPassword;