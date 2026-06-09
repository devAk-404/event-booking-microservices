import { Role } from '../constants/roles';

declare global {
  namespace Express {
    interface UserPayload {
      userId: string;

      role: Role;

      organizationId: string;

      email?: string;
    }

    interface Request {
      user?: UserPayload;
    }
  }
}

export {};
