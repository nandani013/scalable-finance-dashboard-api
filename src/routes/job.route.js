const express = require('express');
const router = express.Router();
const jobController = require('../controllers/job.controller');
const validate = require('../middlewares/validate');
const jobValidation = require('../validations/job.validation');

// Job routes
/**
 * @swagger
 * tags:
 *   name: Jobs
 *   description: Background job management (BullMQ)
 */

/**
 * @swagger
 * /jobs/email:
 *   post:
 *     summary: Create a background email job
 *     tags: [Jobs]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - to
 *               - subject
 *               - message
 *             properties:
 *               to:
 *                 type: string
 *               subject:
 *                 type: string
 *               body:
 *                 type: string

 *     responses:
 *       202:
 *         description: Accepted
 */
router.post('/email', validate(jobValidation.createEmailJob), jobController.createEmailJob);

/**
 * @swagger
 * /jobs/generate-report:
 *   post:
 *     summary: Create a background report generation job
 *     tags: [Jobs]
 *     responses:
 *       202:
 *         description: Accepted
 */
router.post('/generate-report', jobController.generateReportJob);

/**
 * @swagger
 * /jobs/{id}:
 *   get:
 *     summary: Get job status
 *     tags: [Jobs]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Success
 */
router.get('/:id', validate(jobValidation.getJobStatus), jobController.getJobStatus);

module.exports = router;

