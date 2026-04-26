const Joi = require('joi');

const createRecurring = {
  body: Joi.object().keys({
    amount: Joi.number().required().min(0.01),
    type: Joi.string().required().valid('income', 'expense'),
    category: Joi.string().required(),
    startDate: Joi.date().required(),
    description: Joi.string().allow('', null),
  }),
};

module.exports = {
  createRecurring,
};
