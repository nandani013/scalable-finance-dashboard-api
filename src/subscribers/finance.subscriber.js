const pubSubService = require('../services/pubsub.service');
const logger = require('../config/logger');

const initFinanceSubscriber = () => {
  pubSubService.subscribe('FINANCE_RECORD_CREATED', (data) => {
    logger.info(`[Event: FINANCE_RECORD_CREATED] Processing record for user: ${data.userId}`);
    // Here you could trigger push notifications, update real-time dashboards, etc.
    // console.log('New Transaction Data:', data);
  });
};

module.exports = { initFinanceSubscriber };
