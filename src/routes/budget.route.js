const express = require('express');
const budgetController = require('../controllers/budget.controller');
const { protect } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const budgetValidation = require('../validations/budget.validation');

const router = express.Router();

// Apply auth middleware to all budget routes
router.use(protect);


/**
 * @swagger
 * tags:
 *   name: Budgets
 *   description: Budget management and tracking
 */

/**
 * @swagger
 * /budgets:
 *   post:
 *     summary: Create or update a budget
 *     tags: [Budgets]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - category
 *               - monthlyLimit
 *             properties:
 *               category:
 *                 type: string
 *               monthlyLimit:
 *                 type: number
 *     responses:
 *       200:
 *         description: Success
 */
router.post('/', validate(budgetValidation.upsertBudget), budgetController.upsertBudget);

/**
 * @swagger
 * /budgets:
 *   get:
 *     summary: Get all budgets with current status
 *     tags: [Budgets]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Success
 */
router.get('/', budgetController.getBudgets);

module.exports = router;
