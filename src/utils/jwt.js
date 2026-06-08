import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export const signAccessToken = (user) => {
  return jwt.sign(
    { id: user._id.toString(), role: user.role },
    env.JWT_ACCESS_SECRET,
    { expiresIn: env.JWT_ACCESS_EXPIRES_IN }
  );
};

export const signRefreshToken = (user) => {
  return jwt.sign(
    { id: user._id.toString(), tokenVersion: user.tokenVersion },
    env.JWT_REFRESH_SECRET,
    { expiresIn: env.JWT_REFRESH_EXPIRES_IN }
  );
};

export const signPasswordResetToken = (user) => {
  return jwt.sign({ id: user._id.toString() }, env.JWT_RESET_SECRET, {
    expiresIn: env.JWT_RESET_EXPIRES_IN
  });
};

export const verifyAccessToken = (token) => {
  return jwt.verify(token, env.JWT_ACCESS_SECRET);
};

export const verifyRefreshToken = (token) => {
  return jwt.verify(token, env.JWT_REFRESH_SECRET);
};

export const verifyPasswordResetToken = (token) => {
  return jwt.verify(token, env.JWT_RESET_SECRET);
};
