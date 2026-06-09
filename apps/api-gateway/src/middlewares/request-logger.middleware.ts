import { Request, Response, NextFunction } from 'express';

import logger from '../utils/logger';

export function requestLogger(req: Request, res: Response, next: NextFunction) {
  const start = Date.now();

  res.on('finish', () => {
    const responseTime = Date.now() - start;

    const logData = {
      correlationId: req.headers['x-correlation-id'],

      method: req.method,

      url: req.originalUrl,

      statusCode: res.statusCode,

      responseTime,

      ip: req.ip,

      userAgent: req.headers['user-agent'],
    };

    if (res.statusCode >= 500) {
      logger.error(logData, 'Request failed');
    } else if (res.statusCode >= 400) {
      logger.warn(logData, 'Request completed with warning');
    } else {
      logger.info(logData, 'Request completed');
    }
  });

  next();
}
