export interface AuthUser {
  userId: string;
  email: string;
  role: string;
  organizationId?: string | null;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
      correlationId?: string;
    }
  }
}

export {};
