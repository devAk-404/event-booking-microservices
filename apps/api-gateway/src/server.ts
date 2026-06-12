import express from 'express';
import cors from 'cors';
import helmet from 'helmet';

import { env } from './config/env';

import { correlationMiddleware } from './middlewares/correlation.middleware';
import { requestLogger } from './middlewares/request-logger.middleware';
import { authenticate } from './middlewares/authenticate.middleware';
import { errorHandler } from './middlewares/error.middleware';

import healthRoutes from './routes/health.route';

import {
  authProxy,
  organizationProxy,
  userProxy,
  eventProxy,
  bookingProxy,
  notificationProxy,
  auditProxy,
} from './routes/proxies';

import {
  globalLimiter,
  loginLimiter,
  registerLimiter,
  refreshLimiter,
  bookingLimiter,
} from './middlewares/rate-limiters';

const app = express();

app.use(
  cors({
    origin: 'http://localhost:5173',
    credentials: true,
  })
);

app.use(helmet());

app.use(correlationMiddleware);

app.use(requestLogger);

/**
 * Public Routes
 */
app.use('/health', healthRoutes);

/**
 * Auth Routes
 */
app.use('/api/auth/login', loginLimiter);

app.use('/api/auth/register', registerLimiter);

app.use('/api/auth/refresh', refreshLimiter);

app.use('/api/auth', authProxy);

/**
 * Authentication Required
 */
app.use(authenticate);


/**
 * Booking Protection
 */
app.use('/api/bookings', bookingLimiter, bookingProxy);

/**
 * General API Protection
 */
app.use(globalLimiter);

/**
 * Protected Services
 */
app.use('/api/organizations', organizationProxy);

app.use('/api/users', userProxy);

app.use('/api/events', eventProxy);

app.use('/api/notifications', notificationProxy);

app.use('/api/audit', auditProxy);

app.use(errorHandler);

app.listen(env.PORT, () => {
  console.log(`API Gateway running on port ${env.PORT}`);
});