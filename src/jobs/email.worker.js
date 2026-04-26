const { Worker } = require('bullmq');

const connection = {
  host: process.env.REDIS_HOST,
  port: process.env.REDIS_PORT
};

const reportService = require('../services/report.service');

// Create a new worker that listens to the email-queue
const emailWorker = new Worker('email-queue', async job => {
  console.log(`[Worker] Started processing job ${job.id} of type ${job.name}`);
  
  if (job.name === 'generate-report') {
    const { userId, email } = job.data;
    const report = await reportService.generateUserReport(userId);
    console.log(`[Worker] Report generated for ${email}:`, JSON.stringify(report, null, 2));
    // Simulate sending email
    await new Promise(resolve => setTimeout(resolve, 2000));
    return `Report generated and sent to ${email}`;
  }

  if (job.name === 'send-email') {
    console.log(`[Worker] Job Data:`, job.data);
    // Dummy processing: Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Simulate random failure to demonstrate the retry feature
    if (Math.random() < 0.3) {
      throw new Error('Simulated network failure while sending email');
    }

    return 'Email sent successfully to ' + job.data.to;
  }

  return 'Unknown job type';
}, { connection });

// Event Listeners for logging success/failure (Requirement)
emailWorker.on('completed', (job, returnvalue) => {
  console.log(`[Worker - SUCCESS] Job ${job.id} completed! Result: ${returnvalue}`);
});

emailWorker.on('failed', (job, err) => {
  console.error(`[Worker - FAILED] Job ${job.id} failed with error: ${err.message}`);
});

module.exports = emailWorker;
