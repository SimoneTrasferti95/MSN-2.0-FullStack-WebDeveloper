const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('Admin123!', 10);

  const admin = await prisma.user.upsert({
    where: {
      email: 'admin@example.com'
    },
    update: {},
    create: {
      name: 'Admin',
      surname: 'System',
      username: 'admin',
      email: 'admin@example.com',
      passwordHash,
      role: 'ADMIN',
      status: 'OFFLINE',
      mustChangePassword: false
    }
  });

  console.log('Admin creato:', admin.email);
}

main()
  .catch((error) => {
    console.error(error);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

export {};
