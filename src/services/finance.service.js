const Finance = require('../models/finance.model');
const mongoose = require('mongoose');

// Add a new financial record
const addRecord = async (data) => {
  const record = new Finance(data);
  return await record.save();
};

// Get records for a specific user with filters (enhanced with pagination, sorting, and budget status)
const getRecordsByUser = async (userId, filters = {}) => {
  const match = { userId: new mongoose.Types.ObjectId(userId) };

  // 1. Apply Filtering
  if (filters.type) match.type = filters.type;
  if (filters.category) match.category = filters.category;
  if (filters.startDate || filters.endDate) {
    match.date = {};
    if (filters.startDate) match.date.$gte = new Date(filters.startDate);
    if (filters.endDate) match.date.$lte = new Date(filters.endDate);
  }

  // 2. Setup Pagination & Sorting
  const page = parseInt(filters.page, 10) || 1;
  const limit = parseInt(filters.limit, 10) || 10;
  const skip = (page - 1) * limit;
  const sortOrder = filters.sort === 'asc' ? 1 : -1;

  const results = await Finance.aggregate([
    { $match: match },
    {
      $facet: {
        metadata: [{ $count: 'total' }],
        data: [
          { $sort: { date: sortOrder } },
          { $skip: skip },
          { $limit: limit },
          {
            $lookup: {
              from: 'budgets',
              let: { cat: '$category', usr: '$userId' },
              pipeline: [
                {
                  $match: {
                    $expr: {
                      $and: [
                        { $eq: ['$category', '$$cat'] },
                        { $eq: ['$user', '$$usr'] }
                      ]
                    }
                  }
                }
              ],
              as: 'budgetInfo'
            }
          },
          {
            $addFields: {
              budgetLimit: { $ifNull: [{ $arrayElemAt: ['$budgetInfo.monthlyLimit', 0] }, null] }
            }
          },
          {
            $lookup: {
              from: 'finances',
              let: { cat: '$category', usr: '$userId', recDate: '$date' },
              pipeline: [
                {
                  $match: {
                    $expr: {
                      $and: [
                        { $eq: ['$category', '$$cat'] },
                        { $eq: ['$userId', '$$usr'] },
                        { $eq: ['$type', 'expense'] },
                        { $eq: [{ $month: '$date' }, { $month: '$$recDate' }] },
                        { $eq: [{ $year: '$date' }, { $year: '$$recDate' }] }
                      ]
                    }
                  }
                },
                {
                  $group: {
                    _id: null,
                    total: { $sum: '$amount' }
                  }
                }
              ],
              as: 'catSpending'
            }
          },
          {
            $addFields: {
              categoryTotalSpent: { $ifNull: [{ $arrayElemAt: ['$catSpending.total', 0] }, 0] }
            }
          },
          {
            $addFields: {
              isOverBudget: {
                $and: [
                  { $ne: ['$budgetLimit', null] },
                  { $gt: ['$categoryTotalSpent', '$budgetLimit'] }
                ]
              }
            }
          },
          { $project: { budgetInfo: 0, catSpending: 0 } }
        ]
      }
    }
  ]);

  const total = results[0].metadata[0]?.total || 0;

  return {
    records: results[0].data,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
};

// Get summary (total income, total expense, balance) for a user with budget alerts
const getSummary = async (userId, filters = {}) => {
  const match = { userId: new mongoose.Types.ObjectId(userId) };

  if (filters.startDate || filters.endDate) {
    match.date = {};
    if (filters.startDate) match.date.$gte = new Date(filters.startDate);
    if (filters.endDate) match.date.$lte = new Date(filters.endDate);
  }

  const summaryPromise = Finance.aggregate([
    { $match: match },
    {
      $group: {
        _id: '$type',
        total: { $sum: '$amount' },
      },
    },
  ]);

  // Fetch categories that are over budget this month
  const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  const budgetAlertsPromise = Finance.aggregate([
    { $match: { userId: new mongoose.Types.ObjectId(userId), type: 'expense', date: { $gte: startOfMonth } } },
    { $group: { _id: '$category', totalSpent: { $sum: '$amount' } } },
    {
      $lookup: {
        from: 'budgets',
        let: { cat: '$_id', usr: new mongoose.Types.ObjectId(userId) },
        pipeline: [
          {
            $match: {
              $expr: {
                $and: [
                  { $eq: ['$category', '$$cat'] },
                  { $eq: ['$user', '$$usr'] }
                ]
              }
            }
          }
        ],
        as: 'budget'
      }
    },
    { $unwind: '$budget' },
    { $project: { category: '$_id', totalSpent: 1, limit: '$budget.monthlyLimit' } },
    { $match: { $expr: { $gt: ['$totalSpent', '$limit'] } } }
  ]);

  const [summary, budgetAlerts] = await Promise.all([summaryPromise, budgetAlertsPromise]);

  const result = {
    totalIncome: 0,
    totalExpense: 0,
    balance: 0,
    overBudgetAlerts: budgetAlerts,
    isOverBudget: budgetAlerts.length > 0,
  };

  summary.forEach((item) => {
    if (item._id === 'income') {
      result.totalIncome = item.total;
    } else if (item._id === 'expense') {
      result.totalExpense = item.total;
    }
  });

  result.balance = result.totalIncome - result.totalExpense;

  return result;
};


// Get deep analytics (monthly spending and category breakdown)
const getAnalytics = async (userId, options = {}) => {
  const userIdObj = new mongoose.Types.ObjectId(userId);
  const { startDate, endDate, debug = false } = options;

  // Base match criteria
  const match = {
    userId: userIdObj,
    type: 'expense',
  };

  // Add date filtering unless in debug mode
  if (!debug) {
    if (startDate || endDate) {
      match.date = {};
      if (startDate) match.date.$gte = new Date(startDate);
      if (endDate) match.date.$lte = new Date(endDate);
    } else {
      // Default to last 6 months if no dates provided
      const sixMonthsAgo = new Date();
      sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
      match.date = { $gte: sixMonthsAgo };
    }
  }

  // 1. Monthly spending breakdown
  const monthlySpending = await Finance.aggregate([
    { $match: match },
    {
      $group: {
        _id: {
          year: { $year: '$date' },
          month: { $month: '$date' },
        },
        totalAmount: { $sum: '$amount' },
        count: { $sum: 1 },
      },
    },
    {
      $project: {
        _id: 0,
        month: '$_id.month',
        year: '$_id.year',
        totalAmount: 1,
        count: 1,
        monthName: {
          $arrayElemAt: [
            [
              '', 'January', 'February', 'March', 'April', 'May', 'June',
              'July', 'August', 'September', 'October', 'November', 'December'
            ],
            '$_id.month'
          ]
        }

      },
    },
    { $sort: { year: 1, month: 1 } },
  ]);

  // 2. Category breakdown
  const categoryBreakdown = await Finance.aggregate([
    { $match: match },
    {
      $group: {
        _id: '$category',
        totalAmount: { $sum: '$amount' },
        count: { $sum: 1 },
      },
    },
    {
      $project: {
        _id: 0,
        category: '$_id',
        totalAmount: 1,
        count: 1,
      },
    },
    { $sort: { totalAmount: -1 } },
  ]);

  // 3. Top-level summary insights
  const now = new Date();
  const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

  const [currentTotalRes, lastTotalRes] = await Promise.all([
    Finance.aggregate([
      { $match: { userId: userIdObj, date: { $gte: currentMonthStart }, type: 'expense' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]),
    Finance.aggregate([
      { $match: { userId: userIdObj, date: { $gte: lastMonthStart, $lte: lastMonthEnd }, type: 'expense' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ])
  ]);

  const totalExpense = currentTotalRes[0]?.total || 0;
  const lastMonthExpense = lastTotalRes[0]?.total || 0;
  
  let percentageChange = '0%';
  if (lastMonthExpense === 0) {
    percentageChange = totalExpense > 0 ? '+100%' : '0%';
  } else {
    const diff = ((totalExpense - lastMonthExpense) / lastMonthExpense) * 100;
    percentageChange = (diff > 0 ? '+' : '') + diff.toFixed(0) + '%';
  }

  const topCategory = categoryBreakdown.length > 0 ? categoryBreakdown[0].category : 'N/A';

  return {
    totalExpense,
    lastMonthExpense,
    percentageChange,
    topCategory,
    monthlySpending,
    categoryBreakdown,
  };
};


/**
 * Get trends (MoM change)
 * @param {ObjectId} userId
 * @returns {Promise<Object>}
 */
const getTrends = async (userId) => {
  const userIdObj = new mongoose.Types.ObjectId(userId);
  const now = new Date();
  const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

  const [currentMonth, lastMonth] = await Promise.all([
    Finance.aggregate([
      { $match: { userId: userIdObj, date: { $gte: currentMonthStart }, type: 'expense' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]),
    Finance.aggregate([
      { $match: { userId: userIdObj, date: { $gte: lastMonthStart, $lte: lastMonthEnd }, type: 'expense' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ])
  ]);

  const currentTotal = currentMonth[0]?.total || 0;
  const lastTotal = lastMonth[0]?.total || 0;
  const diff = currentTotal - lastTotal;
  const percentageChange = lastTotal === 0 ? 100 : (diff / lastTotal) * 100;

  return {
    currentMonthTotal: currentTotal,
    lastMonthTotal: lastTotal,
    difference: diff,
    percentageChange: percentageChange.toFixed(2),
    status: diff > 0 ? 'increasing' : 'decreasing'
  };
};

module.exports = {
  addRecord,
  getRecordsByUser,
  getSummary,
  getAnalytics,
  getTrends,
};

