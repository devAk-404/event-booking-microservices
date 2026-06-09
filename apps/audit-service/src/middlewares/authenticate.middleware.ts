import { Request, Response, NextFunction } from 'express';

import { JwtUtil } from '../utils/jwt';

export const authenticate = (
  req: Request,
  _res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return next(new Error('Authorization header missing'));
  }

  const [scheme, token] = authHeader.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return next(new Error('Invalid token format'));
  }

  try {
    req.user = JwtUtil.verifyToken(token);

    next();
  } catch {
    return next(new Error('Invalid token'));
  }
};
