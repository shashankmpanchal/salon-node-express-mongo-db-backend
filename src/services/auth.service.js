import crypto from 'crypto';
import { User } from '../models/User.js';
import { USER_ROLES } from '../constants/roles.js';
import { ApiError } from '../utils/ApiError.js';
import {
  signAccessToken,
  signPasswordResetToken,
  signRefreshToken,
  verifyPasswordResetToken,
  verifyRefreshToken
} from '../utils/jwt.js';

const buildTokenResponse = async (user) => {
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  const hashedRefreshToken = crypto.createHash('sha256').update(refreshToken).digest('hex');

  user.refreshToken = hashedRefreshToken;
  await user.save({ validateBeforeSave: false });

  return { accessToken, refreshToken };
};

export const registerUser = async ({ name, email, phone, password }) => {
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError(409, 'Email already registered');
  }

  const user = await User.create({
    name,
    email,
    phone,
    password,
    role: USER_ROLES.CUSTOMER
  });

  const tokens = await buildTokenResponse(user);
  return { user, tokens };
};

export const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email }).select('+password +refreshToken +tokenVersion');
  if (!user || !(await user.isPasswordMatch(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const tokens = await buildTokenResponse(user);
  return { user, tokens };
};

export const refreshUserTokens = async (refreshToken) => {
  if (!refreshToken) {
    throw new ApiError(401, 'Refresh token is required');
  }

  const payload = verifyRefreshToken(refreshToken);
  const user = await User.findById(payload.id).select('+refreshToken +tokenVersion');
  const hashedRefreshToken = crypto.createHash('sha256').update(refreshToken).digest('hex');

  if (!user || user.refreshToken !== hashedRefreshToken || user.tokenVersion !== payload.tokenVersion) {
    throw new ApiError(401, 'Invalid refresh token');
  }

  const tokens = await buildTokenResponse(user);
  return { user, tokens };
};

export const logoutUser = async (userId) => {
  await User.findByIdAndUpdate(userId, {
    $unset: { refreshToken: 1 },
    $inc: { tokenVersion: 1 }
  });
};

export const createPasswordResetToken = async (email) => {
  const user = await User.findOne({ email });
  if (!user) {
    return null;
  }

  return signPasswordResetToken(user);
};

export const resetUserPassword = async ({ token, password }) => {
  const payload = verifyPasswordResetToken(token);
  const user = await User.findById(payload.id).select('+password +tokenVersion');

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  user.password = password;
  user.refreshToken = undefined;
  user.tokenVersion += 1;
  await user.save();
};
