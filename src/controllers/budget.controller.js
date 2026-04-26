const budgetService = require('../services/budget.service');
const catchAsync = require('../utils/catchAsync');

const upsertBudget = catchAsync(async (req, res) => {
  const budget = await budgetService.upsertBudget(req.user.id, req.body);
  res.status(200).send({
    success: true,
    data: budget,
  });
});

const getBudgets = catchAsync(async (req, res) => {
  const budgets = await budgetService.getBudgetsWithStatus(req.user.id);
  res.status(200).send({
    success: true,
    data: budgets,
  });
});

module.exports = {
  upsertBudget,
  getBudgets,
};

