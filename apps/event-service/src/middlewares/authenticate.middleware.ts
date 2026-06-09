import { Request, Response, NextFunction } from 'express';

import { AppError } from '../common/errors/app-error';
import { JwtUtil } from '../utils/jwt';

export const authenticate = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    throw new AppError(401, 'Authorization header missing');
  }

  const [scheme, token] = authHeader.split(' ');

  if (scheme !== 'Bearer' || !token) {
    throw new AppError(401, 'Invalid token format');
  }

  try {
    const payload = JwtUtil.verifyToken(token);

    req.user = payload;

    next();
  } catch {
    throw new AppError(401, 'Invalid or expired token');
  }
};
