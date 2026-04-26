const emailQueue = require('../jobs/email.queue');
const logger = require('../config/logger');

// @desc    Create a new email job
// @route   POST /api/v1/jobs/email
// @access  Private
const createEmailJob = async (req, res, next) => {
  try {
    const { to, subject, body } = req.body;

    logger.info(`Adding email job to queue: to=${to}, subject=${subject}`);

    const job = await emailQueue.addEmailJob({ to, subject, body });

    res.status(201).json({
      success: true,
      data: {
        jobId: job.id,
        status: 'queued',
      },
    });
  } catch (error) {
    logger.error(`Error adding email job: ${error.message}`);
    next(error);
  }
};

// @desc    Get job status
// @route   GET /api/v1/jobs/:id
// @access  Private
const getJobStatus = async (req, res, next) => {
  try {
    const { id } = req.params;

    logger.info(`Checking status for job ID: ${id}`);

    const jobDetails = await emailQueue.getJobDetails(id);

    if (!jobDetails) {
      const error = new Error('Job not found');
      error.statusCode = 404;
      throw error;
    }

    res.status(200).json({
      success: true,
      data: jobDetails,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Trigger a monthly report generation job
// @route   POST /api/v1/jobs/generate-report
// @access  Private
const generateReportJob = async (req, res, next) => {
  try {
    const { _id, email } = req.user;

    logger.info(`Triggering report generation for user: ${email}`);

    // Reusing emailQueue but with a different job name
    const job = await emailQueue.emailQueue.add('generate-report', {
      userId: _id,
      email: email,
    }, {
      attempts: 3,
      backoff: { type: 'exponential', delay: 2000 }
    });

    res.status(201).json({
      success: true,
      data: {
        jobId: job.id,
        status: 'queued',
        message: 'Your report is being generated and will be sent to your email.'
      },
    });
  } catch (error) {
    logger.error(`Error triggering report job: ${error.message}`);
    next(error);
  }
};

module.exports = {
  createEmailJob,
  getJobStatus,
  generateReportJob,
};
