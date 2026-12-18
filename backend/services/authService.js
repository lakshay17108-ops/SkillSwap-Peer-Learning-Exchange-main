const User = require('../models/User');
const AppError = require('../utils/AppError');
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  hashToken,
} = require('../utils/tokenUtils');

const issueAuthTokens = async (user) => {
  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);
  user.refreshTokenHash = hashToken(refreshToken);
  await user.save();
  return { accessToken, refreshToken };
};

const registerUser = async ({ name, email, password, confirmPassword }) => {
  if (!name || !email || !password) {
    throw new AppError('Full name, email, and password are required', 400);
  }
  if (confirmPassword !== undefined && password !== confirmPassword) {
    throw new AppError('Passwords do not match', 400);
  }
  if (password.length < 6) {
    throw new AppError('Password must be at least 6 characters', 400);
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw new AppError('An account with this email already exists', 409);
  }

  const user = new User({
    name: name.trim(),
    email: normalizedEmail,
    password,
    role: 'student',
  });

  const { accessToken, refreshToken } = await issueAuthTokens(user);
  return { user: user.toJSON(), accessToken, refreshToken };
};

const loginUser = async ({ email, password }) => {
  if (!email || !password) {
    throw new AppError('Email and password are required', 400);
  }

  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select('+password +refreshTokenHash');

  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password', 401);
  }

  const { accessToken, refreshToken } = await issueAuthTokens(user);
  return { user: user.toJSON(), accessToken, refreshToken };
};

const refreshAuthSession = async (refreshToken) => {
  if (!refreshToken) {
    throw new AppError('Refresh token is missing', 401);
  }

  let decoded;
  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch (err) {
    throw new AppError('Invalid or expired refresh token', 401);
  }

  const user = await User.findById(decoded.sub).select('+refreshTokenHash');
  if (!user || !user.refreshTokenHash) {
    throw new AppError('Session is no longer valid', 401);
  }

  const incomingHash = hashToken(refreshToken);
  if (incomingHash !== user.refreshTokenHash) {
    user.refreshTokenHash = null;
    await user.save();
    throw new AppError('Refresh token reuse detected. Please log in again.', 401);
  }

  const { accessToken, refreshToken: newRefreshToken } = await issueAuthTokens(user);
  return { user: user.toJSON(), accessToken, refreshToken: newRefreshToken };
};

const logoutUser = async (refreshToken) => {
  if (!refreshToken) return;
  try {
    const decoded = verifyRefreshToken(refreshToken);
    await User.findByIdAndUpdate(decoded.sub, { refreshTokenHash: null });
  } catch {
    // Ignore expired/invalid refresh token during logout
  }
};

module.exports = {
  registerUser,
  loginUser,
  refreshAuthSession,
  logoutUser,
};
