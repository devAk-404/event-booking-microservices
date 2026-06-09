import dotenv from 'dotenv';

dotenv.config();

export interface Env {
  PORT: number;

  NODE_ENV: string;

  DATABASE_URL: string;

  LOG_LEVEL: string;

  JWT_SECRET: string;

  REDIS_URL: string;

  RABBITMQ_URL: string;

  EVENT_SERVICE_GRPC_URL: string;

  AUTH_SERVICE_GRPC_URL: string;
}

export const env: Env = {
  PORT: Number(process.env.PORT) || 5000,

  NODE_ENV: process.env.NODE_ENV || 'development',

  DATABASE_URL:
    process.env.DATABASE_URL ||
    'postgresql://admin:admin@postgres:5432/booking_db',

  LOG_LEVEL: process.env.LOG_LEVEL || 'info',

  JWT_SECRET: process.env.JWT_SECRET || 'super-secret',

  REDIS_URL: process.env.REDIS_URL || 'redis://localhost:6379',

  RABBITMQ_URL: process.env.RABBITMQ_URL || 'amqp://guest:guest@localhost:5672',

  EVENT_SERVICE_GRPC_URL:
    process.env.EVENT_SERVICE_GRPC_URL || 'localhost:6002',

  AUTH_SERVICE_GRPC_URL: process.env.AUTH_SERVICE_GRPC_URL || 'localhost:6001',
};
