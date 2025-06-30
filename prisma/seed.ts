// prisma/seed.ts
import { PrismaClient } from '@prisma/client';
import { Role } from '../src/common/enums/roles.enum'; // Adjust the path if needed

const prisma = new PrismaClient();

async function main() {
  await prisma.user.createMany({
    data: [
      {
        username: 'john',
        email: 'test1@gmail.com',
        password: '$2b$10$7E3Wy08NHDyUPjEGLcLxweThs6NfQ8DNj3KToaZZlBQUSr2p5B4G6', // hashed 'password'
        role: Role.Tourist,
      },
      {
        username: 'owner1',
        email: 'test2@gmail.com',
        password: '$2b$10$klYo5uQKDUxdKrHgYOJZ6u8pA5Pndgcmjqxh/OLRnkRH3m7gHxP5G', // hashed 'ownerpass'
        role: Role.Owner,
      },
    ],
  });

  console.log('✅ Seed complete');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
