import { createRateLimiter } from './rate-limit.middleware';

export const globalLimiter = createRateLimiter({
  points: 500,

  duration: 60,
});

export const authLimiter = createRateLimiter({
  points: 5,

  duration: 60,
});

export const bookingLimiter = createRateLimiter({
  points: 20,

  duration: 60,
});

export const adminLimiter = createRateLimiter({
  points: 1000,

  duration: 60,
});
