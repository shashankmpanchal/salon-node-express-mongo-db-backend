import dotenv from 'dotenv';

dotenv.config({ quiet: true });

export const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: Number(process.env.PORT || 5000),
  API_PREFIX: process.env.API_PREFIX || '/api',
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/hair-saloon-booking',
  JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET || 'dev-access-secret-change-me',
  JWT_ACCESS_EXPIRES_IN: process.env.JWT_ACCESS_EXPIRES_IN || '7d',
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret-change-me',
  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  JWT_RESET_SECRET: process.env.JWT_RESET_SECRET || 'dev-reset-secret-change-me',
  JWT_RESET_EXPIRES_IN: process.env.JWT_RESET_EXPIRES_IN || '15m',
  BCRYPT_SALT_ROUNDS: Number(process.env.BCRYPT_SALT_ROUNDS || 12),
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:3000',
  RATE_LIMIT_WINDOW_MS: Number(process.env.RATE_LIMIT_WINDOW_MS || 15 * 60 * 1000),
  RATE_LIMIT_MAX: Number(process.env.RATE_LIMIT_MAX || 100)
};

export const isProduction = env.NODE_ENV === 'production';
