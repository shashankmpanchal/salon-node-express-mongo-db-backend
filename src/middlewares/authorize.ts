import type { NextFunction, Request, RequestHandler, Response } from 'express';
import type { UserRole } from '../constants/roles.js';
import { ApiError } from '../utils/ApiError.js';

export const authorize = (...roles: (UserRole | UserRole[])[]): RequestHandler => {
  const allowedRoles = roles.flat() as UserRole[];

  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return next(new ApiError(403, 'You do not have permission to perform this action'));
    }

    return next();
  };
};
