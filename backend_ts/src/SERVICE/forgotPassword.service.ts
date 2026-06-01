import crypto from 'crypto';

import prisma from '../Config/prisma';
import { sendResetPasswordEmail } from '../UTILS/mail';

const forgotPassword = async (
  email: string
): Promise<boolean> => {
  const user = await prisma.user.findUnique({
    where: {
      email,
    },
  });

  if (!user || user.deleted) {
    return true;
  }

  const resetToken = crypto
    .randomBytes(32)
    .toString('hex');

  const resetTokenExpires = new Date(
    Date.now() + 1000 * 60 * 30
  );

  await prisma.user.update({
    where: {
      id: user.id,
    },
    data: {
      resetToken,
      resetTokenExpires,
    },
  });

  const resetLink =
    `${process.env.CLIENT_URL}/reset-password` +
    `?token=${resetToken}`;

  await sendResetPasswordEmail({
    to: user.email,
    name: user.name,
    resetLink,
  });

  return true;
};

export default forgotPassword;