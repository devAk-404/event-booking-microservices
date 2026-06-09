import { RateLimiterRedis } from 'rate-limiter-flexible';

import { redis } from '../redis/redis';

console.log('[RATE_LIMIT] factory loaded');

export class RateLimiterFactory {
  static create(points: number, duration: number) {
    return new RateLimiterRedis({
      storeClient: redis,

      keyPrefix: 'event-booking',

      points,

      duration,

      blockDuration: duration,
    });
  }
}
