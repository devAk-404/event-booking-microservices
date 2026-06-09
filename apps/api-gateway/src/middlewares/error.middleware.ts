import { Request, Response, NextFunction } from 'express';

import logger from '../utils/logger';

export function errorHandler(
  error: any,
  req: Request,
  res: Response,
  next: NextFunction
) {
  logger.error(
    {
      correlationId: req.headers['x-correlation-id'],

      method: req.method,

      url: req.originalUrl,

      stack: error.stack,
    },
    'Unhandled error'
  );

  res.status(500).json({
    success: false,

    message: 'Internal server error',
  });
}
