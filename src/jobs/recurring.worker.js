const { Worker, Queue } = require('bullmq');
const recurringService = require('../services/recurring.service');
const logger = require('../config/logger');

const RECURRING_QUEUE_NAME = 'recurring-transactions';

const connection = {
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT, 10) || 6379,
};

// 1. Initialize the Queue
const recurringQueue = new Queue(RECURRING_QUEUE_NAME, {
  connection,
});

// 2. Initialize the Worker
const worker = new Worker(
  RECURRING_QUEUE_NAME,
  async (job) => {
    logger.info(`Starting background job: ${job.name}`);
    await recurringService.processDueTransactions();
  },
  {
    connection,
  }
);

worker.on('completed', (job) => {
  logger.info(`Job ${job.id} (Recurring Transactions) has completed!`);
});

worker.on('failed', (job, err) => {
  logger.error(`Job ${job.id} (Recurring Transactions) has failed with ${err.message}`);
});

/**
 * Schedule the repeatable job
 * Runs every day at midnight (0 0 * * *)
 * For testing, you can change this to run every minute: '* * * * *'
 */
const scheduleRecurringJob = async () => {
  await recurringQueue.add(
    'process-recurring',
    {},
    {
      repeat: {
        pattern: '* * * * *', // Every minute (for testing)
      },
    }
  );
  logger.info('Scheduled repeatable job: Recurring Transactions');
};

// Initialize the schedule
scheduleRecurringJob();

module.exports = { recurringQueue };
