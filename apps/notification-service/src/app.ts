import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import swaggerUi from 'swagger-ui-express';

import { connectDatabase } from './database/mongoose';
import notificationRoutes from './routes/notification.routes';
import { swaggerSpec } from './docs/swagger';
import logger from './utils/logger';

const app = express();

app.use((req, _res, next) => {
  logger.info({ method: req.method, url: req.url }, 'request received');
  next();
});

app.use(helmet());
app.use(cors());
app.use(compression());
app.use(express.json());

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.use('/api/notifications', notificationRoutes);

export async function createApp(): Promise<express.Express> {
  await connectDatabase();
  return app;
}
