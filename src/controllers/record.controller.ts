import { Request, Response, NextFunction } from 'express';
import * as recordService from '../services/record.service';

/**
 * POST /api/records
 * Create a new financial record. Admin only.
 */
export const createRecord = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const record = await recordService.createRecord(req.body, req.user!.id);

    res.status(201).json({
      success: true,
      message: 'Record created successfully.',
      data: record,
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
 * GET /api/records
 * List financial records with filters and pagination. All roles.
 */
export const listRecords = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const filters = {
      type: req.query.type as string,
      category: req.query.category as string,
      from: req.query.from as string,
      to: req.query.to as string,
      page: parseInt(req.query.page as string) || 1,
      limit: parseInt(req.query.limit as string) || 10,
    };

    const result = await recordService.listRecords(filters);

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
 * GET /api/records/:id
 * Get a single financial record. All roles.
 */
export const getRecordById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const record = await recordService.getRecordById(id);

    res.json({
      success: true,
      data: record,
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
 * PUT /api/records/:id
 * Update a financial record. Admin only.
 */
export const updateRecord = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const record = await recordService.updateRecord(id, req.body);

    res.json({
      success: true,
      message: 'Record updated successfully.',
      data: record,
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
 * DELETE /api/records/:id
 * Soft delete a financial record. Admin only.
 */
export const deleteRecord = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const result = await recordService.softDeleteRecord(id);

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
