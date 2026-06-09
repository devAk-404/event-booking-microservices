import { Request, Response, NextFunction } from 'express';
import { AppError } from '../common/errors/app-error';
import logger from '../utils/logger';

export const errorMiddleware = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  logger.error(err);

  if (err instanceof AppError) {
    const response: {
      success: false;
      message: string;
      errors?: unknown;
    } = {
      success: false,
      message: err.message,
    };

    if (err.details) {
      response.errors = err.details;
    }

    return res.status(err.statusCode).json(response);
  }

  return res.status(500).json({
    success: false,
    message: 'Internal Server Error',
  });
};
