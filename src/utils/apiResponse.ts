import type { Response } from 'express';
import type { ValidationErrorItem } from '../types/index.js';

export const successResponse = (
  res: Response,
  message: string,
  data: Record<string, unknown> = {},
  statusCode = 200
) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data
  });
};

export const errorResponse = (
  res: Response,
  message: string,
  errors: ValidationErrorItem[] = [],
  statusCode = 500
) => {
  return res.status(statusCode).json({
    success: false,
    message,
    errors
  });
};
