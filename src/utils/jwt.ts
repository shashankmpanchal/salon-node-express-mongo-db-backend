import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env.js';
import type { JwtAccessPayload, JwtRefreshPayload, JwtResetPayload } from '../types/index.js';
import type { IUser } from '../models/User.js';

const accessSignOptions = { expiresIn: env.JWT_ACCESS_EXPIRES_IN } as SignOptions;
const refreshSignOptions = { expiresIn: env.JWT_REFRESH_EXPIRES_IN } as SignOptions;
const resetSignOptions = { expiresIn: env.JWT_RESET_EXPIRES_IN } as SignOptions;

export const signAccessToken = (user: IUser): string => {
  const payload: JwtAccessPayload = {
    id: user._id.toString(),
    role: user.role
  };

  return jwt.sign(payload, env.JWT_ACCESS_SECRET, accessSignOptions);
};

export const signRefreshToken = (user: IUser): string => {
  const payload: JwtRefreshPayload = {
    id: user._id.toString(),
    tokenVersion: user.tokenVersion
  };

  return jwt.sign(payload, env.JWT_REFRESH_SECRET, refreshSignOptions);
};

export const signPasswordResetToken = (user: IUser): string => {
  const payload: JwtResetPayload = {
    id: user._id.toString()
  };

  return jwt.sign(payload, env.JWT_RESET_SECRET, resetSignOptions);
};

export const verifyAccessToken = (token: string): JwtAccessPayload => {
  return jwt.verify(token, env.JWT_ACCESS_SECRET) as JwtAccessPayload;
};

export const verifyRefreshToken = (token: string): JwtRefreshPayload => {
  return jwt.verify(token, env.JWT_REFRESH_SECRET) as JwtRefreshPayload;
};

export const verifyPasswordResetToken = (token: string): JwtResetPayload => {
  return jwt.verify(token, env.JWT_RESET_SECRET) as JwtResetPayload;
};
