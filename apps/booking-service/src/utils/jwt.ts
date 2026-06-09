import jwt from 'jsonwebtoken';

import { env } from '../config/env';

import { AppError } from '../common/errors/app-error';

export interface JwtPayload {
  userId: string;
  email: string;
  role: string;
  organizationId?: string;
}

export class JwtUtil {
  static verifyToken(token: string): JwtPayload {
    try {
      const decoded = jwt.verify(token, env.JWT_SECRET) as jwt.JwtPayload;

      return {
        userId: decoded.userId as string,

        email: decoded.email as string,

        role: decoded.role as string,

        organizationId: decoded.organizationId as string | undefined,
      };
    } catch {
      throw new AppError(401, 'Invalid or expired token');
    }
  }
}
