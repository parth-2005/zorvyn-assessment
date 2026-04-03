import { Request, Response, NextFunction } from 'express';
import * as dashboardService from '../services/dashboard.service';

/**
 * GET /api/dashboard/summary
 * Get financial summary (total income, expenses, net balance).
 * Analyst + Admin access.
 */
export const getSummary = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const summary = await dashboardService.getSummary();

    res.json({
      success: true,
      data: summary,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/dashboard/categories
 * Get category-wise breakdown of income and expenses.
 * Analyst + Admin access.
 */
export const getCategoryBreakdown = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const categories = await dashboardService.getCategoryBreakdown();

    res.json({
      success: true,
      data: categories,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/dashboard/trends
 * Get monthly income/expense trends.
 * Analyst + Admin access.
 */
export const getTrends = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const trends = await dashboardService.getTrends();

    res.json({
      success: true,
      data: trends,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/dashboard/recent
 * Get the most recent transactions.
 * All roles can access.
 */
export const getRecentTransactions = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const limit = parseInt(req.query.limit as string) || 10;
    const transactions = await dashboardService.getRecentTransactions(limit);

    res.json({
      success: true,
      data: transactions,
    });
  } catch (error) {
    next(error);
  }
};
