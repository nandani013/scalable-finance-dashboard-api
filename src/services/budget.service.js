const Budget = require('../models/budget.model');
const Finance = require('../models/finance.model');
const mongoose = require('mongoose');
const moment = require('moment');

/**
 * Create or update budget
 */
const upsertBudget = async (userId, budgetBody) => {
  return Budget.findOneAndUpdate(
    { user: userId, category: budgetBody.category },
    { ...budgetBody, user: userId },
    { upsert: true, new: true, runValidators: true }
  );
};

/**
 * Get all budgets for a user with current spending status
 */
const getBudgetsWithStatus = async (userId) => {
  const startOfMonth = moment().startOf('month').toDate();
  const endOfMonth = moment().endOf('month').toDate();

  return Budget.aggregate([
    { $match: { user: new mongoose.Types.ObjectId(userId) } },
    {
      $lookup: {
        from: 'finances',
        let: { categoryName: '$category', budgetUser: '$user' },
        pipeline: [
          {
            $match: {
              $expr: {
                $and: [
                  { $eq: ['$category', '$$categoryName'] },
                  { $eq: ['$user', '$$budgetUser'] },
                  { $eq: ['$type', 'expense'] },
                  { $gte: ['$date', startOfMonth] },
                  { $lte: ['$date', endOfMonth] }
                ]
              }
            }
          },
          {
            $group: {
              _id: null,
              totalSpent: { $sum: '$amount' }
            }
          }
        ],
        as: 'spendingInfo'
      }
    },
    {
      $addFields: {
        totalSpent: { $ifNull: [{ $arrayElemAt: ['$spendingInfo.totalSpent', 0] }, 0] }
      }
    },
    {
      $addFields: {
        isOverBudget: { $gt: ['$totalSpent', '$monthlyLimit'] },
        remainingBudget: { $subtract: ['$monthlyLimit', '$totalSpent'] }
      }
    },
    { $project: { spendingInfo: 0 } }
  ]);
};

module.exports = {
  upsertBudget,
  getBudgetsWithStatus,
};
