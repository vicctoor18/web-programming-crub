import { TaskStatus } from '@prisma/client';
import { z } from 'zod';

// Only these fields can be written by the client (protection against mass
// assignment): unknown keys such as `userId` or `id` are rejected with 400.
const itemFields = {
  title: z.string().trim().min(1, 'Title is required').max(200, 'Title is too long'),
  description: z.string().trim().max(2000, 'Description is too long').nullable().optional(),
  status: z.enum(TaskStatus).optional(),
  dueDate: z.coerce.date({ error: 'Invalid date' }).nullable().optional(),
  categoryId: z.string().min(1).nullable().optional(),
};

export const createItemSchema = z.strictObject(itemFields);

export const updateItemSchema = z
  .strictObject(itemFields)
  .partial()
  .refine((data) => Object.keys(data).length > 0, 'Provide at least one field to update');

export const listItemsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(10),
  search: z.string().trim().max(200).optional(),
  status: z.enum(TaskStatus).optional(),
  categoryId: z.string().min(1).optional(),
  sortBy: z.enum(['createdAt', 'updatedAt', 'title', 'dueDate', 'status']).default('createdAt'),
  order: z.enum(['asc', 'desc']).default('desc'),
});

export type CreateItemInput = z.infer<typeof createItemSchema>;
export type UpdateItemInput = z.infer<typeof updateItemSchema>;
export type ListItemsQuery = z.infer<typeof listItemsQuerySchema>;
