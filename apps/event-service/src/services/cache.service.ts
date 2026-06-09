import { redisClient } from '../config/redis';

export class CacheService {
  async get<T>(key: string): Promise<T | null> {
    const value = await redisClient.get(key);

    if (!value) {
      return null;
    }

    return JSON.parse(value) as T;
  }

  async set(key: string, value: unknown, ttlSeconds = 60) {
    await redisClient.set(key, JSON.stringify(value), {
      EX: ttlSeconds,
    });
  }

  async del(key: string) {
    await redisClient.del(key);
  }

  async keys(pattern: string): Promise<string[]> {
    return redisClient.keys(pattern);
  }

  async delMany(keys: string[]) {
    if (!keys.length) {
      return;
    }

    await redisClient.del(keys);
  }
}
