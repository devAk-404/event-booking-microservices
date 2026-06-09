import dotenv from 'dotenv';

dotenv.config();

export interface Env {
  PORT: number;

  NODE_ENV: string;

  LOG_LEVEL: string;

  JWT_SECRET: string;

  REDIS_URL: string;
}

export const env: Env = {
  PORT: Number(process.env.PORT) || 3000,

  NODE_ENV: process.env.NODE_ENV || 'development',

  LOG_LEVEL: process.env.LOG_LEVEL || 'info',

  JWT_SECRET: process.env.JWT_SECRET || 'super-secret-key',

  REDIS_URL: process.env.REDIS_URL || 'redis://localhost:6379',
};
