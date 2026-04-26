const financeService = require('../services/finance.service');
const logger = require('../config/logger');
const { clearUserCache } = require('../middlewares/cache');
const catchAsync = require('../utils/catchAsync');

// @desc    Add a financial record
// @route   POST /api/v1/finance
// @access  Private
const addRecord = catchAsync(async (req, res) => {
  if (!req.user || !req.user._id) {
    const error = new Error('User not found in request');
    error.statusCode = 401;
    throw error;
  }

  logger.info(`User ${req.user._id} is adding a financial record`);
  
  const recordData = {
    ...req.body,
    userId: req.user._id,
  };

  const record = await financeService.addRecord(recordData);
  
  // Publish event for other services/subscribers
  const pubSubService = require('../services/pubsub.service');
  await pubSubService.publish('FINANCE_RECORD_CREATED', {
    recordId: record._id,
    userId: req.user._id,
    amount: record.amount,
    type: record.type,
    category: record.category
  });
  
  // Invalidate summary cache for this user
  await clearUserCache(req.user._id, '/api/v1/finance/summary*');
  
  res.status(201).json({
    success: true,
    data: record,
  });
});

// @desc    Get all records for the authenticated user
// @route   GET /api/v1/finance
// @access  Private
const getRecordsByUser = catchAsync(async (req, res) => {
  if (!req.user || !req.user._id) {
    const error = new Error('User not found in request');
    error.statusCode = 401;
    throw error;
  }

  logger.info(`User ${req.user._id} is fetching financial records`);
  
  const results = await financeService.getRecordsByUser(req.user._id, req.query);
  
  res.status(200).json({
    success: true,
    ...results
  });
});

// @desc    Get financial summary for the authenticated user
// @route   GET /api/v1/finance/summary
// @access  Private
const getSummary = catchAsync(async (req, res) => {
  if (!req.user || !req.user._id) {
    const error = new Error('User not found in request');
    error.statusCode = 401;
    throw error;
  }

  logger.info(`User ${req.user._id} is fetching financial summary`);
  
  const summary = await financeService.getSummary(req.user._id, req.query);
  
  res.status(200).json({
    success: true,
    data: summary,
  });
});

// @desc    Get financial analytics for the authenticated user
// @route   GET /api/v1/finance/analytics
// @access  Private
const getAnalytics = catchAsync(async (req, res) => {
  if (!req.user || !req.user._id) {
    const error = new Error('User not found in request');
    error.statusCode = 401;
    throw error;
  }

  logger.info(`User ${req.user._id} is fetching financial analytics`);
  
  const analytics = await financeService.getAnalytics(req.user._id, req.query);
  
  res.status(200).json({
    success: true,
    data: analytics,
  });
});

// @desc    Get spending trends for the authenticated user
// @route   GET /api/v1/finance/trends
// @access  Private
const getTrends = catchAsync(async (req, res) => {
  if (!req.user || !req.user._id) {
    const error = new Error('User not found in request');
    error.statusCode = 401;
    throw error;
  }

  logger.info(`User ${req.user._id} is fetching financial trends`);
  
  const trends = await financeService.getTrends(req.user._id);
  
  res.status(200).json({
    success: true,
    data: trends,
  });
});

module.exports = {
  addRecord,
  getRecordsByUser,
  getSummary,
  getAnalytics,
  getTrends,
};


