const userService = require('../services/user.service');
const tokenService = require('../services/token.service');
const logger = require('../config/logger');
const catchAsync = require('../utils/catchAsync');

// @desc    Register a new user
// @route   POST /api/v1/auth/register
// @access  Public
const register = catchAsync(async (req, res) => {
  const { name, email, password } = req.body;
  logger.info(`Attempting to register user with email: ${email}`);

  // Check if user exists
  const userExists = await userService.getUserByEmail(email);
  if (userExists) {
    logger.warn(`Registration failed: User already exists (${email})`);
    const error = new Error('User already exists');
    error.statusCode = 400;
    throw error;
  }

  const user = await userService.createUser({ name, email, password });
  logger.info(`User registered successfully: ${user._id}`);

  const tokens = await tokenService.generateAuthTokens(user);

  res.status(201).json({
    success: true,
    data: {
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
      },
      tokens,
    },
  });
});

// @desc    Auth user & get token
// @route   POST /api/v1/auth/login
// @access  Public
const login = catchAsync(async (req, res) => {
  const { email, password } = req.body;
  logger.info(`Login attempt for email: ${email}`);

  const user = await userService.getUserByEmail(email);

  if (user && (await user.matchPassword(password))) {
    logger.info(`User logged in successfully: ${user._id}`);
    const tokens = await tokenService.generateAuthTokens(user);

    res.json({
      success: true,
      data: {
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
        },
        tokens,
      },
    });
  } else {
    logger.warn(`Login failed for email: ${email}`);
    const error = new Error('Invalid email or password');
    error.statusCode = 401;
    throw error;
  }
});

// @desc    Refresh auth tokens
// @route   POST /api/v1/auth/refresh-tokens
// @access  Public
const refreshTokens = catchAsync(async (req, res) => {
  const { refreshToken } = req.body;
  const refreshTokenDoc = await tokenService.verifyToken(refreshToken, 'refresh');
  const user = await userService.getUserById(refreshTokenDoc.user);
  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 401;
    throw error;
  }
  await refreshTokenDoc.deleteOne();
  const tokens = await tokenService.generateAuthTokens(user);
  res.send({ success: true, data: { tokens } });
});

// @desc    Logout
// @route   POST /api/v1/auth/logout
// @access  Public
const logout = catchAsync(async (req, res) => {
  const { refreshToken } = req.body;
  try {
    const refreshTokenDoc = await tokenService.verifyToken(refreshToken, 'refresh');
    if (refreshTokenDoc) {
      await refreshTokenDoc.deleteOne();
    }
  } catch (e) {
    // Token already gone or invalid, which is fine for logout
  }
  res.status(204).send();
});

module.exports = {
  register,
  login,
  refreshTokens,
  logout,
};


