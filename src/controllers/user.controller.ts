import { Request, Response, NextFunction } from 'express';
import * as userService from '../services/user.service';

/**
 * GET /api/users
 * List all users (paginated). Admin only.
 */
export const listUsers = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;

    const result = await userService.listUsers(page, limit);

    res.json({
      success: true,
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
 * GET /api/users/:id
 * Get a single user by ID. Admin only.
 */
export const getUserById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const user = await userService.getUserById(id);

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

/**
 * PUT /api/users/:id
 * Update a user (name, role). Admin only.
 */
export const updateUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const user = await userService.updateUser(id, req.body);

    res.json({
      success: true,
      message: 'User updated successfully.',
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

/**
 * PATCH /api/users/:id/status
 * Activate or deactivate a user. Admin only.
 */
export const updateStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const user = await userService.updateStatus(id, req.body, req.user!.id);

    res.json({
      success: true,
      message: `User ${user.status === 'ACTIVE' ? 'activated' : 'deactivated'} successfully.`,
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

/**
 * DELETE /api/users/:id
 * Remove a user. Admin only.
 */
export const deleteUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const result = await userService.deleteUser(id, req.user!.id);

    res.json({
      success: true,
      message: result.message,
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
