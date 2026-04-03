import { Request, Response, NextFunction } from 'express';
import * as authService from '../services/auth.service';

/**
 * POST /api/auth/register
 * Register a new user account.
 */
export const register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const result = await authService.register(req.body);

    res.status(201).json({
      success: true,
      message: 'User registered successfully.',
      data: result,
    });
  } catch (error: any) {
    if (error.status) {
      res.status(error.status).json({
        success: false,
        error: { message: error.message },
      });
      return;
    }
    next(error);
  }
};

/**
 * POST /api/auth/login
 * Login with email and password. Returns JWT token.
 */
export const login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const result = await authService.login(req.body);

    res.json({
      success: true,
      message: 'Login successful.',
      data: result,
    });
  } catch (error: any) {
    if (error.status) {
      res.status(error.status).json({
        success: false,
        error: { message: error.message },
      });
      return;
    }
    next(error);
  }
};

/**
 * GET /api/auth/me
 * Get current authenticated user info.
 */
export const getMe = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const user = await authService.getMe(req.user!.id);

    res.json({
      success: true,
      data: user,
    });
  } catch (error: any) {
    if (error.status) {
      res.status(error.status).json({
        success: false,
        error: { message: error.message },
      });
      return;
    }
    next(error);
  }
};
