import pinoHttp from 'pino-http';
import logger from '../utils/logger';

export const loggerMiddleware = pinoHttp({
  logger,

  customProps: (req) => ({
    correlationId: req.headers['x-correlation-id'],
  }),
});
