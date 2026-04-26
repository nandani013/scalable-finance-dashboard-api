require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');
const { connectRedis } = require('./config/redis');

// Workers will be initialized inside startServer



const config = require('./config/config');
const logger = require('./config/logger');

const startServer = async () => {
  try {
    // Connect to external services
    await connectDB();
    await connectRedis();

    // Initialize Background Workers
    require('./jobs/email.worker');
    require('./jobs/recurring.worker');


    // Event-driven architecture: Connect PubSub & Subscriptions
    const pubSubService = require('./services/pubsub.service');
    const { initFinanceSubscriber } = require('./subscribers/finance.subscriber');
    await pubSubService.connect();
    initFinanceSubscriber();


    // Start Express server
    const server = app.listen(config.port, () => {
      logger.info(`Server running in ${config.env} mode on port ${config.port}`);
    });

    // Handle unhandled promise rejections gracefully
    process.on('unhandledRejection', (err, promise) => {
      logger.error(`Unhandled Rejection: ${err.message}`);
      server.close(() => process.exit(1));
    });

  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
