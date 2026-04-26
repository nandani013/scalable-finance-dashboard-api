const recurringService = require('../services/recurring.service');
const catchAsync = require('../utils/catchAsync');

const createRecurring = catchAsync(async (req, res) => {
  const rule = await recurringService.createRecurring(req.user.id, req.body);
  res.status(201).send({ success: true, data: rule });
});

const getRecurringRules = catchAsync(async (req, res) => {
  const rules = await recurringService.getRecurringRules(req.user.id);
  res.status(200).send({ success: true, data: rules });
});

module.exports = {
  createRecurring,
  getRecurringRules,
};

