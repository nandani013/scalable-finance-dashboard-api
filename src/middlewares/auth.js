const jwt = require('jsonwebtoken');
const userService = require('../services/user.service');
const logger = require('../config/logger');

const protect = async (req, res, next) => {
  let token;
 
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];

      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret123');

      // Support both new 'sub' field and old 'id' field for backward compatibility
      const userId = decoded.sub || decoded.id;
      req.user = await userService.getUserById(userId);


      if (!req.user) {
        const error = new Error('Not authorized, user not found');
        error.statusCode = 401;
        throw error;
      }

      next();
    } catch (error) {
      logger.error(`Auth Middleware Error: ${error.message}`);
      const err = new Error('Not authorized, token failed');
      err.statusCode = 401;
      next(err);
    }
  } else {
    const error = new Error('Not authorized, no token');
    error.statusCode = 401;
    next(error);
  }
};

module.exports = { protect };
