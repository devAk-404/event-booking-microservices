import mongoose from 'mongoose';

import { logger } from '../utils/logger';

const mongoUri =
  process.env.MONGODB_URI || 'mongodb://localhost:27017/audit-service';

export async function connectDatabase(): Promise<void> {
  try {
    await mongoose.connect(mongoUri, {
      autoIndex: true,
    });

    logger.info('✓ MongoDB connected');
  } catch (error) {
    logger.error({ error }, '✗ MongoDB connection failed');

    throw error;
  }
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();

  logger.info('✓ MongoDB disconnected');
}
