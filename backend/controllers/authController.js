const asyncHandler = require('../utils/asyncHandler');
const authService = require('../services/authService');
const { getRefreshCookieOptions } = require('../utils/tokenUtils');

const register = asyncHandler(async (req, res) => {
  const { name, email, password, confirmPassword } = req.body;
  const { user, accessToken, refreshToken } = await authService.registerUser({
    name,
    email,
    password,
    confirmPassword,
  });

  res.cookie('refreshToken', refreshToken, getRefreshCookieOptions());

  res.status(201).json({
    success: true,
    message: 'Account created successfully',
    data: { user, accessToken },
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const { user, accessToken, refreshToken } = await authService.loginUser({ email, password });

  res.cookie('refreshToken', refreshToken, getRefreshCookieOptions());

  res.status(200).json({
    success: true,
    message: 'Logged in successfully',
    data: { user, accessToken },
  });
});

const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken || req.body?.refreshToken;
  const { user, accessToken, refreshToken } = await authService.refreshAuthSession(token);

  res.cookie('refreshToken', refreshToken, getRefreshCookieOptions());

  res.status(200).json({
    success: true,
    data: { user, accessToken },
  });
});

const logout = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken || req.body?.refreshToken;
  await authService.logoutUser(token);

  res.clearCookie('refreshToken', {
    httpOnly: true,
    sameSite: getRefreshCookieOptions().sameSite,
    secure: getRefreshCookieOptions().secure,
    path: '/api/auth',
  });

  res.status(200).json({
    success: true,
    message: 'Logged out successfully',
  });
});

module.exports = { register, login, refresh, logout };
