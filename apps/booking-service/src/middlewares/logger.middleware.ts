import pinoHttp from 'pino-http';

import logger from '../utils/logger';

export const requestLogger = pinoHttp({
  logger,

  customProps: (req) => ({
    correlationId: req.headers['x-correlation-id'],
  }),

  customSuccessMessage: (req, res) => `${req.method} ${req.url} completed`,

  customErrorMessage: (req, res, err) => `${req.method} ${req.url} failed`,
});
