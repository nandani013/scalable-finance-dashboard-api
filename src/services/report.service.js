const financeService = require('./finance.service');
const logger = require('../config/logger');

/**
 * Generate a financial report for a user
 * @param {string} userId 
 * @returns {Promise<Object>}
 */
const generateUserReport = async (userId) => {
  logger.info(`Generating financial report for user ${userId}`);
  
  // Fetch analytics and summary
  const analytics = await financeService.getAnalytics(userId);
  const summary = await financeService.getSummary(userId);
  
  // Simulate report formatting/generation
  const report = {
    userId,
    generatedAt: new Date(),
    summary,
    analytics,
    recommendations: [
      summary.balance > 0 ? 'Your balance is positive, consider investing.' : 'Your expenses exceed income, review your spending.',
      analytics.categoryBreakdown.length > 0 ? `Your top spending category is ${analytics.categoryBreakdown[0]._id}.` : 'Start tracking categories to see insights.'
    ]
  };
  
  return report;
};

module.exports = {
  generateUserReport
};
