import express from 'express';

import { connectDatabase } from './database/mongoose';

import { startAuditConsumer } from './consumers/audit.consumer';

import auditRoutes from './routes/audit.routes';

import { logger } from './utils/logger';

import swaggerUi from 'swagger-ui-express';

import { swaggerSpec } from './docs/swagger';

const app = express();

app.use((req, _res, next) => {
  console.log('REQUEST RECEIVED:', req.method, req.url);

  next();
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
  });

  console.log('HEALTH RESPONSE SENT');
});

app.use('/api/audit', auditRoutes);

const port = process.env.PORT || 4100;

async function bootstrap() {
  try {
    await connectDatabase();

    await startAuditConsumer();

    app.listen(port, () => {
      logger.info({ port }, 'Audit service listening');
    });
  } catch (error) {
    console.log('BOOTSTRAP ERROR', error);

    logger.error({ error }, 'Failed to start audit service');

    process.exit(1);
  }
}

bootstrap();
