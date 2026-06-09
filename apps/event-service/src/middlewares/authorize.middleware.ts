import { Request, Response, NextFunction } from 'express';

import { AppError } from '../common/errors/app-error';
import { Role } from '../constants/roles';

export const authorize =
  (roles: Role[]) => (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      throw new AppError(401, 'Unauthorized');
    }

    if (!roles.includes(req.user.role as Role)) {
      throw new AppError(403, 'Forbidden');
    }

    next();
  };
