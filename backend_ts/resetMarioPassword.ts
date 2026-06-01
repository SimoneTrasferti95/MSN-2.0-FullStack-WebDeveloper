import 'dotenv/config';
import bcrypt from 'bcrypt';

import prisma from './src/Config/prisma';

async function main(): Promise<void> {
  const passwordHash = await bcrypt.hash('admin123', 10);

  const user = await prisma.user.update({
    where: {
      id: 1
    },
    data: {
      email: 'mario@example.com',
      passwordHash,
      role: 'ADMIN',
      accountStatus: 'APPROVED',
      mustChangePassword: false,
      deleted: false
    }
  });

  console.log('ADMIN RIPRISTINATO ✅');
  console.log(user);
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });