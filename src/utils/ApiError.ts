import type { ValidationErrorItem } from '../types/index.js';

export class ApiError extends Error {
  statusCode: number;
  errors: ValidationErrorItem[];
  success: boolean;

  constructor(statusCode: number, message: string, errors: ValidationErrorItem[] = []) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.success = false;
    Error.captureStackTrace(this, this.constructor);
  }
}
