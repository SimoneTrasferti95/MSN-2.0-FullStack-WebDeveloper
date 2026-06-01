import { Prisma } from '@prisma/client';

const safeUserSelect = {
  id: true,
  name: true,
  surname: true,
  username: true,
  email: true,
  pictureUrl: true,
  role: true,
  status: true
} satisfies Prisma.UserSelect;

export default safeUserSelect;