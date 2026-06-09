import express, { Express, NextFunction, Request, Response } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';

import healthRoutes from './routes/health.routes';
import eventRoutes from './routes/event.routes';

import { correlationMiddleware } from './middlewares/correlation.middleware';
import { loggerMiddleware } from './middlewares/logger.middleware';
import { validateContentType } from './middlewares/validate.middleware';
import { errorMiddleware } from './middlewares/error.middleware';
import { AppError } from './common/errors/app-error';

import swaggerUi from 'swagger-ui-express';

import { swaggerSpec } from './config/swagger';
import { apiRateLimiter } from './middlewares/rate-limit.middleware';

const app: Express = express();

// Middleware
app.use(helmet());
app.use(
  cors({
    origin: ['http://localhost:3000', 'http://localhost:3001'],
    credentials: true,
  })
);
app.use(compression());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(apiRateLimiter);
app.use(correlationMiddleware);
app.use(loggerMiddleware);
app.use(validateContentType);

// API Routes
app.use('/health', healthRoutes);
app.use('/api/events', eventRoutes);

// Swagger
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// 404 Handler
app.use((req: Request, res: Response, next: NextFunction) => {
  next(new AppError(404, 'Route not found'));
});

// Error handling middleware
app.use(errorMiddleware);

export default app;
