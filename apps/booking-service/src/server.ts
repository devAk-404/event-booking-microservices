import app from './app';

import { env } from './config/env';

import logger from './utils/logger';

import { prisma } from './database/prisma';

const PORT = env.PORT;

async function startServer() {
  try {
    await prisma.$connect();

    logger.info('✓ Database connected');

    const server = app.listen(PORT, () => {
      logger.info(`✓ Booking Service running on port ${PORT}`);
    });

    const gracefulShutdown = async (signal: string) => {
      logger.info(`${signal} received. Shutting down gracefully...`);

      server.close(async () => {
        await prisma.$disconnect();

        logger.info('✓ Database disconnected');

        process.exit(0);
      });
    };

    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
  } catch (error) {
    logger.error({ error }, '✗ Failed to start Booking Service');

    process.exit(1);
  }
}

process.on('uncaughtException', (error) => {
  logger.error({ error }, 'Uncaught Exception');

  process.exit(1);
});

process.on('unhandledRejection', (reason) => {
  logger.error({ reason }, 'Unhandled Rejection');

  process.exit(1);
});

startServer();
