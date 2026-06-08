import { asyncHandler } from '../utils/asyncHandler.js';
import { successResponse } from '../utils/apiResponse.js';
import {
  createPasswordResetToken,
  loginUser,
  logoutUser,
  refreshUserTokens,
  registerUser,
  resetUserPassword
} from '../services/auth.service.js';

const authCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict'
};

export const register = asyncHandler(async (req, res) => {
  const { user, tokens } = await registerUser(req.body);
  res.cookie('refreshToken', tokens.refreshToken, authCookieOptions);
  return successResponse(res, 'User registered successfully', { user, ...tokens }, 201);
});

export const login = asyncHandler(async (req, res) => {
  const { user, tokens } = await loginUser(req.body);
  res.cookie('refreshToken', tokens.refreshToken, authCookieOptions);
  return successResponse(res, 'Login successful', { user, ...tokens });
});

export const refreshToken = asyncHandler(async (req, res) => {
  const token = req.body.refreshToken || req.cookies.refreshToken;
  const { user, tokens } = await refreshUserTokens(token);
  res.cookie('refreshToken', tokens.refreshToken, authCookieOptions);
  return successResponse(res, 'Token refreshed successfully', { user, ...tokens });
});

export const logout = asyncHandler(async (req, res) => {
  await logoutUser(req.user._id);
  res.clearCookie('refreshToken');
  return successResponse(res, 'Logout successful');
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const resetToken = await createPasswordResetToken(req.body.email);
  return successResponse(res, 'Password reset instructions generated', { resetToken });
});

export const resetPassword = asyncHandler(async (req, res) => {
  await resetUserPassword(req.body);
  return successResponse(res, 'Password reset successfully');
});

export const profile = asyncHandler(async (req, res) => {
  return successResponse(res, 'Profile fetched successfully', { user: req.user });
});
