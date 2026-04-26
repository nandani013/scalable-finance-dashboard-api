const express = require('express');
const router = express.Router();

const userRoute = require('./user.route');
const financeRoute = require('./finance.route');
const jobRoute = require('./job.route');
const budgetRoute = require('./budget.route');
const recurringRoute = require('./recurring.route');


const { getRedisClient } = require('../config/redis');
const mongoose = require('mongoose');

// Define a simple health check route
router.get('/health', async (req, res) => {
  const dbStatus = mongoose.connection.readyState === 1 ? 'up' : 'down';
  let redisStatus = 'down';

  try {
    const redisClient = getRedisClient();
    if (redisClient && redisClient.isOpen) {
      await redisClient.ping();
      redisStatus = 'up';
    }
  } catch (err) {
    redisStatus = 'down';
  }

  const status = dbStatus === 'up' && redisStatus === 'up' ? 200 : 503;

  res.status(status).json({
    status: status === 200 ? 'ok' : 'error',
    timestamp: new Date(),
    services: {
      database: dbStatus,
      redis: redisStatus,
    },
  });
});

const authRoute = require('./auth.route');
const { protect } = require('../middlewares/auth');

// Resources routes
router.use('/auth', authRoute);
router.use('/users', userRoute); // We could protect this too if needed
router.use('/finance', protect, financeRoute);
router.use('/jobs', protect, jobRoute);
router.use('/budgets', protect, budgetRoute);
router.use('/recurring', protect, recurringRoute);

module.exports = router;

