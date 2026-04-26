const logger = require('../config/logger');

/**
 * Middleware to restrict access based on user roles
 * @param {...string} roles - Allowed roles
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      const error = new Error('User not authenticated');
      error.statusCode = 401;
      return next(error);
    }

    if (!roles.includes(req.user.role)) {
      logger.warn(`User ${req.user._id} with role ${req.user.role} attempted to access an ${roles.join(', ')} only resource`);
      const error = new Error(`Role ${req.user.role} is not authorized to access this resource`);
      error.statusCode = 403;
      return next(error);
    }

    next();
  };
};

module.exports = authorize;
