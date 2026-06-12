import { Request, Response, NextFunction } from 'express';

import { RateLimiterFactory } from '../infra/rate-limit/rate-limit.factory';

export function createRateLimiter(options: {
  prefix: string,
  points: number;
  duration: number;
  keyGenerator?: (req: Request) => string;
}) {
  const limiter = RateLimiterFactory.create(options.prefix, options.points, options.duration);

  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const key = options.keyGenerator
        ? options.keyGenerator(req)
        : req.ip || 'unknown';

      const result = await limiter.consume(key);

      res.setHeader('X-RateLimit-Remaining', result.remainingPoints);

      next();
    } catch (error: any) {
      if (error?.remainingPoints !== undefined) {
        res.setHeader('Retry-After', Math.ceil(error.msBeforeNext / 1000));

        return res.status(429).json({
          success: false,
          message: 'Too many requests',
        });
      }

      console.error('Rate limiter error', error);

      next();
    }
  };
}
