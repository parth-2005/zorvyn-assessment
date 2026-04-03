import { Request, Response, NextFunction } from 'express';
import { Role } from '../types/constants';

/**
 * Role-based authorization middleware factory.
 * Checks if req.user.role is in the allowed roles array.
 * Must be used AFTER authenticate middleware.
 *
 * Usage: authorize('ADMIN') or authorize('ANALYST', 'ADMIN')
 */
export const authorize = (...roles: Role[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: { message: 'Authentication required.' },
      });
      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        error: {
          message: 'Access denied. Insufficient permissions.',
          required: roles,
          current: req.user.role,
        },
      });
      return;
    }

    next();
  };
};
