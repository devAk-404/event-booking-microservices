import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';

import bookingRoutes from './routes/booking.routes';

import healthRoutes from './routes/health.routes';

import { errorMiddleware } from './middlewares/error-handler.middleware';

import { correlationMiddleware } from './middlewares/correlation-id.middleware';

import { apiRateLimiter } from './middlewares/rate-limit.middleware';

import { requestLogger } from './middlewares/logger.middleware';

import { setupSwagger } from './config/swagger';

const app = express();

/**
 * Security
 */
app.use(helmet());

app.use(
  cors({
    origin: true,
    credentials: true,
  })
);

/**
 * Compression
 */
app.use(compression());

/**
 * Request Parsing
 */
app.use(express.json());

app.use(
  express.urlencoded({
    extended: true,
  })
);

/**
 * Correlation ID
 */
app.use(correlationMiddleware);

/**
 * Request Logging
 */
app.use(requestLogger);

/**
 * Rate Limiting
 */
app.use(apiRateLimiter);

/**
 * Swagger
 */
setupSwagger(app);

/**
 * Health Check
 */
app.use('/health', healthRoutes);

/**
 * Booking Routes
 */
app.use('/api/bookings', bookingRoutes);

/**
 * Route Not Found
 */
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

/**
 * Global Error Handler
 * MUST be last
 */
app.use(errorMiddleware);

export default app;
