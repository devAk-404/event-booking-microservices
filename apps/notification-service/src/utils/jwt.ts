import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key';

export class JwtUtil {
  static verifyToken(token: string) {
    return jwt.verify(token, JWT_SECRET) as any;
  }
}
