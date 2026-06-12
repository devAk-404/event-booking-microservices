import { RateLimiterRedis } from 'rate-limiter-flexible';

import { redis } from '../redis/redis';

console.log('[RATE_LIMIT] factory loaded');

export class RateLimiterFactory {
  static create(prefix: string, points: number, duration: number) {
    return new RateLimiterRedis({
      storeClient: redis,

      keyPrefix: prefix || 'event-booking',

      points,

      duration,

      blockDuration: duration,
    });
  }
}
