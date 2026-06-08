import mongoose from 'mongoose';
import { successResponse } from '../utils/apiResponse.js';

export const healthCheck = (_req, res) => {
  return successResponse(res, 'Service is healthy', {
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
};
