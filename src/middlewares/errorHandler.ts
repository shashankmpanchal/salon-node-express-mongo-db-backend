import type { ErrorRequestHandler, NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import { ApiError } from '../utils/ApiError.js';
import { errorResponse } from '../utils/apiResponse.js';
import { logger } from '../utils/logger.js';
import { isProduction } from '../config/env.js';

interface MongoDuplicateKeyError extends Error {
  code?: number;
  keyValue?: Record<string, unknown>;
}

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  let error: ApiError | Error = err as Error;

  if (err instanceof mongoose.Error.CastError) {
    error = new ApiError(400, 'Invalid resource identifier');
  }

  const duplicateError = err as MongoDuplicateKeyError;
  if (duplicateError?.code === 11000) {
    const field = Object.keys(duplicateError.keyValue || {})[0] || 'field';
    error = new ApiError(409, `${field} already exists`);
  }

  if (err instanceof Error && (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError')) {
    error = new ApiError(401, 'Invalid or expired token');
  }

  const apiError = error instanceof ApiError ? error : new ApiError(500, error.message);
  const statusCode = apiError.statusCode || 500;
  const message = statusCode === 500 && isProduction ? 'Internal server error' : apiError.message;
  const errors = apiError.errors || [];

  logger.error(message, {
    statusCode,
    stack: err instanceof Error ? err.stack : undefined,
    errors
  });

  return errorResponse(res, message, errors, statusCode);
};
