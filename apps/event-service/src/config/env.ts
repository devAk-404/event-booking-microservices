import dotenv from 'dotenv';

dotenv.config();

export interface Env {
  PORT: number;
  DATABASE_URL: string;
  LOG_LEVEL: string;
  JWT_SECRET: string;
  GRPC_PORT: number;
  REDIS_URL: string;
  EVENT_SERVICE_GRPC_URL: string;
}

export const env: Env = {
  PORT: Number(process.env.PORT) || 4000,
  DATABASE_URL:
    process.env.DATABASE_URL ||
    'postgresql://user:password@localhost:5432/event_db',
  LOG_LEVEL: process.env.LOG_LEVEL || 'info',
  JWT_SECRET: process.env.JWT_SECRET || 'super-secret',
  GRPC_PORT: Number(process.env.GRPC_PORT) || 6002,
  REDIS_URL: process.env.REDIS_URL || '',
  EVENT_SERVICE_GRPC_URL: process.env.EVENT_SERVICE_GRPC_URL || 'localhost:5000'
};
