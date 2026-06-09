import { Request, Response, NextFunction } from 'express';

import { JwtUtil } from '../utils/jwt';
import { AppError } from '../common/app-error';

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

    (req as any).user = payload;

    /**
     * Forward user context
     * to downstream services
     */
    req.headers['x-user-id'] = payload.userId;

    req.headers['x-role'] = payload.role;

    req.headers['x-organization-id'] = payload.organizationId || '';

    next();
  } catch {
    throw new AppError(401, 'Invalid or expired token');
  }
};
