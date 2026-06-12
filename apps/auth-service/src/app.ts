import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import { correlationMiddleware } from './middlewares/correlation.middleware';
import { httpLogger } from './middlewares/logger.middleware';
import './config/env';
import authRoutes from './routes/auth.routes';
import healthRoutes from './routes/health.routes';
import swaggerUi from 'swagger-ui-express';
import userRoutes from './routes/user.routes';
import cookieParser from 'cookie-parser';
import { swaggerSpec } from './config/swagger';
import errorMiddleware from './middlewares/error.middleware';
import organizationRoutes from './routes/organization.routes';

const app = express();

app.use(helmet());

app.use(
  cors({
    origin: true,
    credentials: true,
  })
);

app.use(compression());

app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));
app.use(correlationMiddleware);
app.use(httpLogger);

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use('/api/auth', authRoutes);

app.use('/api/users', userRoutes);
app.use('/api/organizations', organizationRoutes);

app.use('/health', healthRoutes);

app.use(errorMiddleware);

export default app;
