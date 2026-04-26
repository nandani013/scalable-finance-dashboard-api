const express = require('express');
const recurringController = require('../controllers/recurring.controller');
const { protect } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const recurringValidation = require('../validations/recurring.validation');

const router = express.Router();

router.use(protect);

/**
 * @swagger
 * tags:
 *   name: Recurring
 *   description: Automated recurring transactions
 */

/**
 * @swagger
 * /recurring:
 *   post:
 *     summary: Create a recurring transaction rule
 *     tags: [Recurring]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [amount, type, category, startDate]
 *             properties:
 *               amount: { type: number }
 *               type: { type: string, enum: [income, expense] }
 *               category: { type: string }
 *               startDate: { type: string, format: date-time }
 *               description: { type: string }
 *     responses:
 *       201:
 *         description: Created
 */
router.post('/', validate(recurringValidation.createRecurring), recurringController.createRecurring);

/**
 * @swagger
 * /recurring:
 *   get:
 *     summary: Get all recurring rules
 *     tags: [Recurring]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Success
 */
router.get('/', recurringController.getRecurringRules);

module.exports = router;
