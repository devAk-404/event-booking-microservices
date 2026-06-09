import jwt from 'jsonwebtoken';
import { env } from '../config/env';

const JWT_SECRET = env.JWT_SECRET;

export class JwtUtil {
  static verifyToken(token: string) {
    return jwt.verify(token, JWT_SECRET) as any;
  }
}
