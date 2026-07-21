import type { Request, Response } from 'express';
import { successResponse } from '../utils/apiResponse.js';
import mongoose from 'mongoose';

export const healthCheck = (_req: Request, res: Response) => {
  return successResponse(res, 'Service is healthy', {
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
};
