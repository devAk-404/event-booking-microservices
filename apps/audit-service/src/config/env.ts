import dotenv from 'dotenv';
import { StringValue } from 'ms';

dotenv.config();

export interface Env {
  PORT: number;
  JWT_SECRET: string;
  JWT_EXPIRES_IN: StringValue;
  REFRESH_TOKEN_EXPIRES: StringValue;
  MONGODB_URI: string;
}

export const env: Env = {
  PORT: Number(process.env.PORT) || 3001,

  JWT_SECRET: process.env.JWT_SECRET || 'super-secret',

  JWT_EXPIRES_IN: (process.env.JWT_EXPIRES_IN || '15m') as StringValue,

  REFRESH_TOKEN_EXPIRES: (process.env.REFRESH_TOKEN_EXPIRES ||
    '7d') as StringValue,

  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/audit',
};
