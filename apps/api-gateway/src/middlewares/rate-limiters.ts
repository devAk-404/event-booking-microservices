import { createRateLimiter } from './rate-limit.middleware';

export const globalLimiter = createRateLimiter({
  prefix: 'global',
  points: 500,
  duration: 60,
});

export const loginLimiter = createRateLimiter({
  prefix: 'login',
  points: 5,
  duration: 60,
});

export const registerLimiter = createRateLimiter({
  prefix: 'register',
  points: 10,
  duration: 60,
});

export const refreshLimiter = createRateLimiter({
  prefix: 'refresh',
  points: 30,
  duration: 60,
});

export const bookingLimiter = createRateLimiter({
  prefix: 'booking',
  points: 20,
  duration: 60,
});

export const adminLimiter = createRateLimiter({
  prefix: 'admin',
  points: 100,
  duration: 60,
});