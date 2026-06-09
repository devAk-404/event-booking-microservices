import { Request, Response, NextFunction } from 'express';
import { v4 as uuid } from 'uuid';

export const correlationMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const correlationId = req.headers['x-correlation-id']?.toString() || uuid();

  req.headers['x-correlation-id'] = correlationId;

  res.setHeader('x-correlation-id', correlationId);

  next();
};
