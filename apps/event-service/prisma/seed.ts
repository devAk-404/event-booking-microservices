import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create sample events
  const event1 = await prisma.event.create({
    data: {
      title: 'Tech Conference 2026',
      description: 'Annual tech conference with industry leaders',
      date: new Date('2026-07-15'),
      location: 'Convention Center, New York',
      capacity: 1000,
      seats: {
        create: Array.from({ length: 100 }, (_, i) => ({
          seatNumber: `A${i + 1}`,
          available: true,
        })),
      },
    },
  });

  const event2 = await prisma.event.create({
    data: {
      title: 'Web Development Summit',
      description: 'Learn latest web development trends',
      date: new Date('2026-08-20'),
      location: 'Tech Hub, San Francisco',
      capacity: 500,
      seats: {
        create: Array.from({ length: 50 }, (_, i) => ({
          seatNumber: `B${i + 1}`,
          available: true,
        })),
      },
    },
  });

  console.log('✓ Database seeded successfully');
  console.log(`Created events: ${event1.id}, ${event2.id}`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
