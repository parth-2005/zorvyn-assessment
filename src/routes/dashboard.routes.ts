import { Router } from 'express';
import * as dashboardController from '../controllers/dashboard.controller';
import { authenticate } from '../middleware/authenticate';
import { authorize } from '../middleware/authorize';

const router = Router();

// All dashboard routes require authentication
router.use(authenticate);

/**
 * @swagger
 * /api/dashboard/summary:
 *   get:
 *     summary: Get financial summary (total income, expenses, net balance)
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Financial summary
 *       403:
 *         description: Analyst or Admin only
 */
router.get('/summary', authorize('ANALYST', 'ADMIN'), dashboardController.getSummary);

/**
 * @swagger
 * /api/dashboard/categories:
 *   get:
 *     summary: Get category-wise breakdown
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Category breakdown
 *       403:
 *         description: Analyst or Admin only
 */
router.get('/categories', authorize('ANALYST', 'ADMIN'), dashboardController.getCategoryBreakdown);

/**
 * @swagger
 * /api/dashboard/trends:
 *   get:
 *     summary: Get monthly income/expense trends
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Monthly trend data
 *       403:
 *         description: Analyst or Admin only
 */
router.get('/trends', authorize('ANALYST', 'ADMIN'), dashboardController.getTrends);

/**
 * @swagger
 * /api/dashboard/recent:
 *   get:
 *     summary: Get the most recent transactions
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: Recent transactions
 */
router.get('/recent', dashboardController.getRecentTransactions);

export default router;
