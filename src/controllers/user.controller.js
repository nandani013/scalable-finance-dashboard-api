const userService = require('../services/user.service');
const logger = require('../config/logger');

// @desc    Get user by ID
// @route   GET /api/v1/users/:id
// @access  Public
const getUser = async (req, res, next) => {
  try {
    logger.info(`Fetching user with ID: ${req.params.id}`);
    const user = await userService.getUserById(req.params.id);
    if (!user) {
      logger.warn(`User not found: ${req.params.id}`);
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }
    
    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new user
// @route   POST /api/v1/users
// @access  Public
const createUser = async (req, res, next) => {
  try {
    logger.info(`Creating new user: ${req.body.email}`);
    const user = await userService.createUser(req.body);
    res.status(201).json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUser,
  createUser,
};
