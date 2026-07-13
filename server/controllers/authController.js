import * as authService from '../services/authService.js';
import { catchAsync, sendSuccess } from '../utils/apiResponse.js';
import { getCookieOptions } from '../utils/tokenUtils.js';
import LoginHistory from '../models/LoginHistory.js';

const sanitizeUser = (user) => ({
  _id: user._id,
  firstName: user.firstName,
  lastName: user.lastName,
  name: `${user.firstName} ${user.lastName}`.trim(),
  email: user.email,
  role: user.role,
  avatar: user.avatar,
  phone: user.phone,
  isEmailVerified: user.isEmailVerified,
  isActive: user.isActive,
  createdAt: user.createdAt,
});

const setAuthCookies = (res, accessToken, refreshToken) => {
  res.cookie('accessToken', accessToken, getCookieOptions(15 * 60 * 1000));
  res.cookie('refreshToken', refreshToken, getCookieOptions(7 * 24 * 60 * 60 * 1000));
};

export const register = catchAsync(async (req, res) => {
  const { user, accessToken, refreshToken } = await authService.registerUser(req.body);
  
  try {
    await LoginHistory.create({
      user: user._id,
      name: `${user.firstName} ${user.lastName}`.trim(),
      email: user.email,
      role: user.role
    });
  } catch (err) {
    console.error('Failed to create login history:', err);
  }

  setAuthCookies(res, accessToken, refreshToken);
  sendSuccess(res, 201, 'Registration successful. Please verify your email.', {
    user: sanitizeUser(user),
    accessToken,
    refreshToken,
  });
});

export const login = catchAsync(async (req, res) => {
  const { user, accessToken, refreshToken } = await authService.loginUser(req.body);
  
  try {
    await LoginHistory.create({
      user: user._id,
      name: `${user.firstName} ${user.lastName}`.trim(),
      email: user.email,
      role: user.role
    });
  } catch (err) {
    console.error('Failed to create login history:', err);
  }

  setAuthCookies(res, accessToken, refreshToken);
  sendSuccess(res, 200, 'Login successful', {
    user: sanitizeUser(user),
    accessToken,
    refreshToken,
  });
});

export const logout = catchAsync(async (req, res) => {
  await authService.logoutUser(req.user._id);
  res.clearCookie('accessToken');
  res.clearCookie('refreshToken');
  sendSuccess(res, 200, 'Logged out successfully');
});

export const refreshToken = catchAsync(async (req, res) => {
  const token = req.body.refreshToken || req.cookies?.refreshToken;
  const { accessToken, refreshToken: newRefreshToken } =
    await authService.refreshAccessToken(token);
  setAuthCookies(res, accessToken, newRefreshToken);
  sendSuccess(res, 200, 'Token refreshed', { accessToken, refreshToken: newRefreshToken });
});

export const verifyEmail = catchAsync(async (req, res) => {
  const user = await authService.verifyEmail(req.query.token);
  sendSuccess(res, 200, 'Email verified successfully', { user: sanitizeUser(user) });
});

export const forgotPassword = catchAsync(async (req, res) => {
  await authService.forgotPassword(req.body.email);
  sendSuccess(res, 200, 'Password reset link sent to your email');
});

export const resetPassword = catchAsync(async (req, res) => {
  const { user, accessToken, refreshToken } = await authService.resetPassword(
    req.body.token,
    req.body.password
  );
  setAuthCookies(res, accessToken, refreshToken);
  sendSuccess(res, 200, 'Password reset successful', {
    user: sanitizeUser(user),
    accessToken,
    refreshToken,
  });
});

export const changePassword = catchAsync(async (req, res) => {
  const { accessToken, refreshToken } = await authService.changePassword(
    req.user._id,
    req.body.currentPassword,
    req.body.password
  );
  setAuthCookies(res, accessToken, refreshToken);
  sendSuccess(res, 200, 'Password changed successfully', { accessToken, refreshToken });
});

export const getMe = catchAsync(async (req, res) => {
  sendSuccess(res, 200, 'User profile fetched', { user: sanitizeUser(req.user) });
});
