import { Request, Response, NextFunction } from 'express';
import { AppError } from '../common/errors/app-error';
import { ZodSchema } from 'zod';

export const validateContentType = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (['POST', 'PUT', 'PATCH'].includes(req.method)) {
    const contentType = req.headers['content-type'];
    if (!contentType || !contentType.includes('application/json')) {
      throw new AppError(400, 'Content-Type must be application/json');
    }
  }
  next();
};

export const validate =
  (schema: ZodSchema) =>
  (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      throw new AppError(400, 'Validation failed', result.error.flatten());
    }

    req.body = result.data;

    next();
  };
