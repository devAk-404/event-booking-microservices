import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env';

import { correlationMiddleware } from './middlewares/correlation.middleware';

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
  authLimiter,
  bookingLimiter,
  globalLimiter,
} from './middlewares/rate-limiters';

import { authenticate } from './middlewares/authenticate.middleware';

import { requestLogger } from './middlewares/request-logger.middleware';
import { errorHandler } from './middlewares/error.middleware';

const app = express();

app.use(cors());
app.use(helmet());

// app.use(express.json());
app.use(correlationMiddleware);

app.use(requestLogger);

app.use('/api/auth', authLimiter, authProxy);

app.use('/health', healthRoutes);

app.use(authenticate);

app.use('/api/bookings', bookingLimiter, bookingProxy);

app.use(globalLimiter);

app.use('/api/organizations', organizationProxy);

app.use('/api/users', userProxy);

app.use('/api/events', eventProxy);

app.use('/api/notifications', notificationProxy);

app.use('/api/audit', auditProxy);

app.use(errorHandler);

app.listen(env.PORT, () => {
  console.log('API Gateway running on port', env.PORT);
});
