import bcrypt from 'bcrypt';

import prisma from '../Config/prisma';
import { generateToken } from '../Utils/jwt';
import sanitizeUser from '../Utils/sanitizeUser';

type LoginData = {
  email: string;
  password: string;
};

type RegisterData = {
  name: string;
  surname: string;
  username: string;
  email: string;
  phone?: string;
  address?: string;
  pictureUrl?: string;
};

type ChangePasswordData = {
  currentPassword: string;
  newPassword: string;
};

export const loginUser = async (
  data: LoginData
) => {
  const cleanEmail = data.email.trim().toLowerCase();

  console.log('LOGIN EMAIL:', cleanEmail);

  const user = await prisma.user.findFirst({
    where: {
      email: {
        equals: cleanEmail,
      },
    },
  });

  console.log(
    'USER TROVATO:',
    user?.email
  );

  if (!user || user.deleted) {
    throw new Error(
      'Credenziali non valide'
    );
  }

  if (user.accountStatus === 'PENDING') {
    throw new Error(
      'Account in attesa di approvazione amministratore'
    );
  }

  if (user.accountStatus === 'REJECTED') {
    throw new Error(
      'Account non approvato'
    );
  }

  if (!user.passwordHash) {
    throw new Error(
      'Password iniziale non ancora impostata dall’amministratore'
    );
  }

  const isPasswordValid =
    await bcrypt.compare(
      data.password,
      user.passwordHash
    );

  console.log(
    'PASSWORD VALIDA:',
    isPasswordValid
  );

  if (!isPasswordValid) {
    throw new Error(
      'Credenziali non valide'
    );
  }

  const token = generateToken(user);

  return {
    token,
    mustChangePassword:
      user.mustChangePassword,
    user: sanitizeUser(user),
  };
};

export const registerUser = async (
  data: RegisterData
) => {
  const cleanEmail =
    data.email.trim().toLowerCase();

  const cleanUsername =
    data.username.trim();

  const existingUser =
    await prisma.user.findFirst({
      where: {
        OR: [
          { email: cleanEmail },
          { username: cleanUsername },
        ],
      },
    });

  if (existingUser) {
    throw new Error(
      'Email o username già in uso'
    );
  }

  const user =
    await prisma.user.create({
      data: {
        name: data.name.trim(),
        surname: data.surname.trim(),
        username: cleanUsername,
        email: cleanEmail,
        passwordHash: null,
        phone: data.phone ?? '',
        address: data.address ?? '',
        pictureUrl:
          data.pictureUrl ?? '',
        accountStatus: 'PENDING',
        mustChangePassword: true,
      },
    });

  return sanitizeUser(user);
};

export const changePassword =
  async (
    userId: number,
    data: ChangePasswordData
  ) => {
    const user =
      await prisma.user.findUnique({
        where: {
          id: userId,
        },
      });

    if (!user || user.deleted) {
      throw new Error(
        'Utente non trovato'
      );
    }

    if (!user.passwordHash) {
      throw new Error(
        'Password iniziale non ancora impostata'
      );
    }

    const isCurrentPasswordValid =
      await bcrypt.compare(
        data.currentPassword,
        user.passwordHash
      );

    if (!isCurrentPasswordValid) {
      throw new Error(
        'Password attuale non corretta'
      );
    }

    const newPasswordHash =
      await bcrypt.hash(
        data.newPassword,
        10
      );

    const updatedUser =
      await prisma.user.update({
        where: {
          id: userId,
        },
        data: {
          passwordHash:
            newPasswordHash,
          mustChangePassword: false,
        },
      });

    return sanitizeUser(
      updatedUser
    );
  };