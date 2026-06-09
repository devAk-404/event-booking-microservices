import jwt, { Secret } from 'jsonwebtoken';
import { env } from '../config/env';

export interface JwtPayload {
  userId: string;
  email: string;
  role: string;
  organizationId?: string | null;
}

export class JwtUtil {
  static generateAccessToken(payload: JwtPayload): string {
    return jwt.sign(payload, env.JWT_SECRET as Secret, {
      expiresIn: env.JWT_EXPIRES_IN,
    }) as string;
  }

  static generateRefreshToken(payload: JwtPayload): string {
    return jwt.sign(payload, env.JWT_SECRET as Secret, {
      expiresIn: env.REFRESH_TOKEN_EXPIRES,
    }) as string;
  }

  static verifyToken(token: string): JwtPayload {
    const decoded = jwt.verify(token, env.JWT_SECRET) as jwt.JwtPayload;

    return {
      userId: decoded.userId as string,
      email: decoded.email as string,
      role: decoded.role as string,
      organizationId: decoded.organizationId as string | null | undefined,
    };
  }
}
