const Joi = require('joi');

const addRecord = {
  body: Joi.object().keys({
    type: Joi.string().required().valid('income', 'expense'),
    amount: Joi.number().required().min(0),
    category: Joi.string().required(),
    date: Joi.date(),
    description: Joi.string().allow('', null),
    userId: Joi.string(),
  }),
};

const getRecords = {
  query: Joi.object().keys({
    type: Joi.string().valid('income', 'expense'),
    startDate: Joi.date(),
    endDate: Joi.date(),
    category: Joi.string(),
    page: Joi.number().integer().min(1),
    limit: Joi.number().integer().min(1),
    sort: Joi.string().valid('asc', 'desc'),
  }),
};

module.exports = {
  addRecord,
  getRecords,
};
