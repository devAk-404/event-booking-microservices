import { Request, Response, NextFunction } from 'express';
import { v4 as uuid } from 'uuid';

export const correlationMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const correlationId = req.headers['x-correlation-id'] || uuid();

  req.headers['x-correlation-id'] = correlationId as string;

  res.setHeader('X-Correlation-ID', correlationId);

  next();
};
