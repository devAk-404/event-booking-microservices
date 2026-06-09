import 'express';

declare global {
  namespace Express {
    interface UserPayload {
      userId: string;
      email: string;
      role: string;
      organizationId?: string | null;
    }

    interface Request {
      user?: UserPayload;
      correlationId?: string;
    }
  }
}

export {};
