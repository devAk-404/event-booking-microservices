import Redis from 'ioredis';

console.log('[REDIS] redis.ts loaded');

export const redis = new Redis(
  process.env.REDIS_URL || 'redis://localhost:6379',
  {
    enableReadyCheck: true,
    maxRetriesPerRequest: 3,
    lazyConnect: true,
  }
);

redis.on('connect', () => {
  console.log('[REDIS] Connected');
});

redis.on('ready', () => {
  console.log('[REDIS] Ready');
});

redis.on('error', (error) => {
  console.error('[REDIS] Error', error);
});
