const Joi = require('joi');

const upsertBudget = {
  body: Joi.object().keys({
    category: Joi.string().required(),
    monthlyLimit: Joi.number().required().min(0),
  }),
};

module.exports = {
  upsertBudget,
};
