import cors from 'cors';
import { env, isProduction } from './env.js';

const allowedOrigins = env.CLIENT_URL.split(',').map((origin) => origin.trim());

export const corsMiddleware = cors({
  origin(origin, callback) {
    if (!origin || !isProduction || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
});
