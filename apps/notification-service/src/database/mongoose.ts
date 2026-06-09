import mongoose from 'mongoose';

import logger from '../utils/logger';

const mongoUri =
  process.env.MONGODB_URI || 'mongodb://localhost:27017/notification-service';

export async function connectDatabase() {
  try {
    await mongoose.connect(mongoUri);

    logger.info('✓ MongoDB connected');
  } catch (error) {
    logger.error({ error }, '✗ MongoDB connection failed');

    throw error;
  }
}

export async function disconnectDatabase() {
  await mongoose.disconnect();

  logger.info('✓ MongoDB disconnected');
}
