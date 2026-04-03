import prisma from '../config/database';
import { CreateRecordInput, UpdateRecordInput } from '../validators/record.validator';

interface ListRecordsFilters {
  type?: string;
  category?: string;
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
}

/**
 * Create a new financial record.
 */
export const createRecord = async (data: CreateRecordInput, userId: string) => {
  const record = await prisma.financialRecord.create({
    data: {
      amount: data.amount,
      type: data.type,
      category: data.category,
      date: new Date(data.date),
      notes: data.notes || null,
      userId,
    },
    include: {
      createdBy: {
        select: { id: true, name: true, email: true },
      },
    },
  });

  return record;
};

/**
 * List financial records with filters and pagination.
 * Always excludes soft-deleted records.
 */
export const listRecords = async (filters: ListRecordsFilters) => {
  const page = filters.page || 1;
  const limit = filters.limit || 10;
  const skip = (page - 1) * limit;

  // Build where clause
  const where: any = {
    isDeleted: false,
  };

  if (filters.type) {
    where.type = filters.type.toUpperCase();
  }

  if (filters.category) {
    where.category = {
      contains: filters.category,
    };
  }

  if (filters.from || filters.to) {
    where.date = {};
    if (filters.from) {
      where.date.gte = new Date(filters.from);
    }
    if (filters.to) {
      where.date.lte = new Date(filters.to);
    }
  }

  const [records, total] = await Promise.all([
    prisma.financialRecord.findMany({
      where,
      skip,
      take: limit,
      include: {
        createdBy: {
          select: { id: true, name: true, email: true },
        },
      },
      orderBy: { date: 'desc' },
    }),
    prisma.financialRecord.count({ where }),
  ]);

  return {
    records,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Get a single financial record by ID.
 * Returns 404 if not found or soft-deleted.
 */
export const getRecordById = async (id: string) => {
  const record = await prisma.financialRecord.findFirst({
    where: { id, isDeleted: false },
    include: {
      createdBy: {
        select: { id: true, name: true, email: true },
      },
    },
  });

  if (!record) {
    throw { status: 404, message: 'Record not found.' };
  }

  return record;
};

/**
 * Update a financial record.
 */
export const updateRecord = async (id: string, data: UpdateRecordInput) => {
  // Verify record exists and is not soft-deleted
  const existingRecord = await prisma.financialRecord.findFirst({
    where: { id, isDeleted: false },
  });

  if (!existingRecord) {
    throw { status: 404, message: 'Record not found.' };
  }

  const updateData: any = { ...data };
  if (data.date) {
    updateData.date = new Date(data.date);
  }

  const record = await prisma.financialRecord.update({
    where: { id },
    data: updateData,
    include: {
      createdBy: {
        select: { id: true, name: true, email: true },
      },
    },
  });

  return record;
};

/**
 * Soft delete a financial record.
 * Sets isDeleted to true instead of actually removing.
 */
export const softDeleteRecord = async (id: string) => {
  // Verify record exists and is not already deleted
  const existingRecord = await prisma.financialRecord.findFirst({
    where: { id, isDeleted: false },
  });

  if (!existingRecord) {
    throw { status: 404, message: 'Record not found.' };
  }

  await prisma.financialRecord.update({
    where: { id },
    data: { isDeleted: true },
  });

  return { message: 'Record deleted successfully.' };
};
