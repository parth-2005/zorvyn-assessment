import { z } from 'zod';

export const createRecordSchema = z.object({
  amount: z
    .number()
    .positive('Amount must be a positive number'),
  type: z.enum(['INCOME', 'EXPENSE'], {
    message: 'Type must be INCOME or EXPENSE',
  }),
  category: z
    .string()
    .min(1, 'Category is required')
    .max(100, 'Category must be at most 100 characters')
    .trim(),
  date: z
    .string()
    .datetime({ message: 'Date must be a valid ISO 8601 datetime' })
    .or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format')),
  notes: z
    .string()
    .max(500, 'Notes must be at most 500 characters')
    .trim()
    .optional()
    .nullable(),
});

export const updateRecordSchema = z.object({
  amount: z
    .number()
    .positive('Amount must be a positive number')
    .optional(),
  type: z
    .enum(['INCOME', 'EXPENSE'], {
      message: 'Type must be INCOME or EXPENSE',
    })
    .optional(),
  category: z
    .string()
    .min(1, 'Category is required')
    .max(100, 'Category must be at most 100 characters')
    .trim()
    .optional(),
  date: z
    .string()
    .datetime({ message: 'Date must be a valid ISO 8601 datetime' })
    .or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'))
    .optional(),
  notes: z
    .string()
    .max(500, 'Notes must be at most 500 characters')
    .trim()
    .optional()
    .nullable(),
});

export type CreateRecordInput = z.infer<typeof createRecordSchema>;
export type UpdateRecordInput = z.infer<typeof updateRecordSchema>;
