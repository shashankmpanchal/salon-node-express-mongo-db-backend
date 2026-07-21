import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { validationResult } from 'express-validator';
import { ApiError } from '../utils/ApiError.js';

export const validate: RequestHandler = (req: Request, _res: Response, next: NextFunction) => {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  const errors = result.array().map((error) => ({
    field: 'path' in error ? String(error.path) : undefined,
    message: String(error.msg)
  }));

  return next(new ApiError(422, 'Validation failed', errors));
};
