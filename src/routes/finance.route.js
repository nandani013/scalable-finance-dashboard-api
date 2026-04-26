const express = require('express');
const router = express.Router();
const financeController = require('../controllers/finance.controller');
const validate = require('../middlewares/validate');
const financeValidation = require('../validations/finance.validation');
const { cache } = require('../middlewares/cache');

// Routes mapped to controllers
// All finance routes are protected in routes/index.js
/**
 * @swagger
 * tags:
 *   name: Finance
 *   description: Financial records and analytics
 */

/**
 * @swagger
 * /finance:
 *   get:
 *     summary: Get all records for authenticated user (Paginated)
 *     tags: [Finance]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10 }
 *       - in: query
 *         name: type
 *         schema: { type: string, enum: [income, expense] }
 *       - in: query
 *         name: category
 *         schema: { type: string }
 *       - in: query
 *         name: sort
 *         schema: { type: string, enum: [asc, desc], default: desc }
 *       - in: query
 *         name: startDate
 *         schema: { type: string, format: date }
 *       - in: query
 *         name: endDate
 *         schema: { type: string, format: date }
 *     responses:
 *       200:
 *         description: Success
 */

router.get('/', validate(financeValidation.getRecords), financeController.getRecordsByUser);

/**
 * @swagger
 * /finance/summary:
 *   get:
 *     summary: Get financial summary (Cached)
 *     tags: [Finance]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Success
 */
router.get('/summary', validate(financeValidation.getRecords), cache(300), financeController.getSummary);

/**
 * @swagger
 * /finance/analytics:
 *   get:
 *     summary: Get deep analytics
 *     tags: [Finance]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Success
 */
router.get('/analytics', financeController.getAnalytics);

/**
 * @swagger
 * /finance/trends:
 *   get:
 *     summary: Get spending trends (MoM)
 *     tags: [Finance]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Success
 */
router.get('/trends', financeController.getTrends);

/**
 * @swagger
 * /finance:
 *   post:
 *     summary: Add a new record
 *     tags: [Finance]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - type
 *               - amount
 *               - category
 *             properties:
 *               type:
 *                 type: string
 *                 enum: [income, expense]
 *               amount:
 *                 type: number
 *               category:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       201:
 *         description: Created
 */
router.post('/', validate(financeValidation.addRecord), financeController.addRecord);

module.exports = router;

