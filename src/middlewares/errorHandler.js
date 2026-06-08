import mongoose from 'mongoose';
import { ApiError } from '../utils/ApiError.js';
import { errorResponse } from '../utils/apiResponse.js';
import { logger } from '../utils/logger.js';
import { isProduction } from '../config/env.js';

export const errorHandler = (err, _req, res, _next) => {
  let error = err;

  if (err instanceof mongoose.Error.CastError) {
    error = new ApiError(400, 'Invalid resource identifier');
  }

  if (err?.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    error = new ApiError(409, `${field} already exists`);
  }

  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    error = new ApiError(401, 'Invalid or expired token');
  }

  const statusCode = error.statusCode || 500;
  const message = statusCode === 500 && isProduction ? 'Internal server error' : error.message;
  const errors = error.errors || [];

  logger.error(message, {
    statusCode,
    stack: err.stack,
    errors
  });

  return errorResponse(res, message, errors, statusCode);
};
