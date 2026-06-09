import bcrypt from 'bcrypt';

import { PrismaClient, Role } from '../src/generated/prisma';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('Password@123', 12);

  const organization = await prisma.organization.upsert({
    where: {
      id: 'seed-org',
    },

    update: {},

    create: {
      id: 'seed-org',
      name: 'Loop Methods',
    },
  });

  await prisma.user.upsert({
    where: {
      email: 'superadmin@test.com',
    },

    update: {},

    create: {
      name: 'Super Admin',

      email: 'superadmin@test.com',

      passwordHash,

      role: Role.SUPER_ADMIN,

      isActive: true,
    },
  });

  // await prisma.user.upsert({
  //   where: {
  //     email:
  //       "orgadmin@test.com",
  //   },

  //   update: {},

  //   create: {
  //     name:
  //       "Organization Admin",

  //     email:
  //       "orgadmin@test.com",

  //     passwordHash,

  //     role: Role.ORG_ADMIN,

  //     organizationId:
  //       organization.id,

  //     isActive: true,
  //   },
  // });

  //   await prisma.user.upsert({
  //   where: {
  //     email: "orgadmin2@test.com",
  //   },

  //   update: {},

  //   create: {
  //     name: "Second Admin",

  //     email: "orgadmin@test.com",

  //     passwordHash,

  //     role: Role.ORG_ADMIN,

  //     organizationId: "seed-org",

  //     isActive: true,
  //   },
  // });

  await prisma.user.upsert({
    where: {
      email: 'user2@test.com',
    },

    update: {},

    create: {
      name: 'Customer',

      email: 'user2@test.com',

      passwordHash,

      role: Role.CUSTOMER,

      organizationId: organization.id,

      isActive: true,
    },
  });

  console.log('Seed completed successfully');
}

main()
  .catch((error) => {
    console.error(error);

    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
