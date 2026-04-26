/**
 * Captures errors in asynchronous functions and passes them to the next middleware.
 * This eliminates the need for try-catch blocks in every controller.
 */
const catchAsync = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch((err) => next(err));
};

module.exports = catchAsync;
