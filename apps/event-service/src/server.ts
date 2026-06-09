import app from './app';

import { env } from './config/env';

import logger from './utils/logger';

import { prisma } from './database/prisma';

import { startGrpcServer } from './grpc/grpc.server';

import { eventGrpcController } from './grpc/event.grpc.controller';

import { redisClient } from './config/redis';

const PORT = env.PORT;

async function startServer() {
  try {
    await prisma.$connect();

    logger.info('✓ Database connected');

    await redisClient.connect();

    logger.info('✓ Redis connected');

    const httpServer = app.listen(PORT, () => {
      logger.info(`✓ Event Service running on port ${PORT}`);
    });

    const grpcServer = startGrpcServer(eventGrpcController);

    const gracefulShutdown = async (signal: string) => {
      logger.info(`${signal} received. Shutting down gracefully...`);

      httpServer.close(async () => {
        grpcServer.forceShutdown();

        await prisma.$disconnect();

        await redisClient.quit();

        logger.info('✓ Redis disconnected');

        logger.info('✓ Database disconnected');

        logger.info('✓ HTTP Server closed');

        process.exit(0);
      });
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));

    process.on('SIGINT', () => gracefulShutdown('SIGINT'));
  } catch (error) {
    logger.error({ error }, '✗ Failed to start Event Service');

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
