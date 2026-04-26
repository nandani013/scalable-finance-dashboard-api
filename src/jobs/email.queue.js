const { Queue } = require('bullmq');

// BullMQ uses ioredis which takes this configuration format perfectly
const connection = {
  host: process.env.REDIS_HOST,
  port: process.env.REDIS_PORT
};

// Create a new queue
const emailQueue = new Queue('email-queue', { connection });

// Function to add a job with retry policy
const addEmailJob = async (emailData) => {
  return await emailQueue.add('send-email', emailData, {
    attempts: 3, // Retry failed jobs (max 3 retries)
    backoff: {
      type: 'exponential',
      delay: 2000,
    },
  });
};

// Function to fetch job status
const getJobDetails = async (jobId) => {
  const job = await emailQueue.getJob(jobId);
  if (!job) {
    return null;
  }
  
  const state = await job.getState();
  
  return {
    id: job.id,
    name: job.name,
    state, // active, completed, failed, waiting, delayed, etc
    progress: job.progress,
    result: job.returnvalue,
    failedReason: job.failedReason,
    timestamp: job.timestamp,
    processedOn: job.processedOn,
    finishedOn: job.finishedOn
  };
};

module.exports = {
  emailQueue,
  addEmailJob,
  getJobDetails
};
