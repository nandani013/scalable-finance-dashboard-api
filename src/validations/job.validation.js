const Joi = require('joi');

const createEmailJob = {
  body: Joi.object().keys({
    to: Joi.string().required().email(),
    subject: Joi.string().required(),
    body: Joi.string().required(),
  }),
};

const getJobStatus = {
  params: Joi.object().keys({
    id: Joi.string().required(),
  }),
};

module.exports = {
  createEmailJob,
  getJobStatus,
};
