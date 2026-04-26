const logger = require('../config/logger');
const config = require('../config/config');

const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;
  error.name = err.name;
  error.statusCode = err.statusCode || 500;

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    const message = `Resource not found / Invalid ID: ${err.value}`;
    error = new Error(message);
    error.statusCode = 404;
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const message = 'Duplicate field value entered';
    error = new Error(message);
    error.statusCode = 400;
  }

  // Mongoose validation or Joi validation error
  if (err.name === 'ValidationError') {
    const message = err.errors 
      ? Object.values(err.errors).map(val => val.message).join(', ')
      : err.message;
    error = new Error(message);
    error.statusCode = 400;
  }

  res.locals.errorMessage = err.message;

  const response = {
    code: error.statusCode,
    message: error.message || 'Internal Server Error',
    ...(config.env === 'development' && { stack: err.stack }),
  };

  logger.error(`${error.statusCode} - ${error.message} - ${req.originalUrl} - ${req.method} - ${req.ip}`);

  res.status(error.statusCode).json(response);
};

module.exports = errorHandler;
