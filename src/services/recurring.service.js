const RecurringTransaction = require('../models/recurring.model');
const financeService = require('./finance.service');
const logger = require('../config/logger');
const moment = require('moment');

/**
 * Create a recurring transaction rule
 */
const createRecurring = async (userId, data) => {
  const nextPaymentDate = data.startDate || new Date();
  return RecurringTransaction.create({
    ...data,
    user: userId,
    nextPaymentDate,
  });
};

/**
 * Get all recurring rules for a user
 */
const getRecurringRules = async (userId) => {
  return RecurringTransaction.find({ user: userId });
};

/**
 * Process all due recurring transactions
 * This is called by the background worker
 */
const processDueTransactions = async () => {
  const now = new Date();
  const dueTransactions = await RecurringTransaction.find({
    isActive: true,
    nextPaymentDate: { $lte: now },
  });

  logger.info(`Processing ${dueTransactions.length} due recurring transactions`);

  for (const rule of dueTransactions) {
    try {
      // 1. Create the actual financial record
      await financeService.addRecord({
        userId: rule.user,
        amount: rule.amount,
        type: rule.type,
        category: rule.category,
        description: `Recurring: ${rule.description || rule.category}`,
        date: rule.nextPaymentDate,
      });

      // 2. Update the next payment date (move forward by 1 month)
      rule.nextPaymentDate = moment(rule.nextPaymentDate).add(1, 'month').toDate();
      await rule.save();
      
      logger.info(`Successfully processed recurring transaction for user ${rule.user} (Category: ${rule.category})`);
    } catch (error) {
      logger.error(`Failed to process recurring transaction ${rule._id}: ${error.message}`);
    }
  }
};

module.exports = {
  createRecurring,
  getRecurringRules,
  processDueTransactions,
};
