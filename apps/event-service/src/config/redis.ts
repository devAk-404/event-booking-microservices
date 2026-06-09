import { createClient } from 'redis';
import { env } from './env';

export const redisClient = createClient({
  url: env.REDIS_URL,
});

redisClient.on('error', (error) => {
  console.error('Redis Error', error);
});

redisClient.on('connect', () => {
  console.log('Redis Connected');
});
