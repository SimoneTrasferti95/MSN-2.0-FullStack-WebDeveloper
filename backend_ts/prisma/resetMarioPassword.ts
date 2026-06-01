const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('Mario123!', 10);

  const user = await prisma.user.update({
    where: {
      email: 'mario@example.com'
    },
    data: {
      passwordHash,
      mustChangePassword: false,
      deleted: false
    }
  });

  console.log('Password aggiornata per:', user.email);
  console.log('Nuova password: Mario123!');
}

main()
  .catch((error) => {
    console.error(error);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

export {};
