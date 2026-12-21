import { z } from 'zod';

export const idParamsSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum(['pending', 'confirmed', 'processing', 'shipped', 'completed', 'cancelled']),
});

export const updateInquiryStatusSchema = z.object({
  status: z.enum(['new', 'in_review', 'resolved']),
});

export const createBookSchema = z.object({
  title: z.string().trim().min(2).max(255),
  author: z.string().trim().min(2).max(255),
  publisher: z.string().trim().min(2).max(180),
  brand: z.string().trim().min(2).max(150),
  isbn: z.string().trim().min(10).max(32),
  category: z.string().trim().min(2).max(120),
  priceLkr: z.number().positive().max(1000000),
  stockQty: z.number().int().min(0).max(100000),
  deliveryAvailable: z.boolean().default(true),
  collectionAvailable: z.boolean().default(true),
  description: z.string().trim().min(10).max(4000),
});

export const updateBookStockSchema = z.object({
  stockQty: z.number().int().min(0).max(100000),
  priceLkr: z.number().positive().max(1000000).optional(),
});

export const updateUserRoleSchema = z.object({
  role: z.enum(['customer', 'editor', 'admin']),
});

export const updateUserApprovalSchema = z.object({
  approvalStatus: z.enum(['approved', 'pending', 'rejected']),
});

export type CreateBookInput = z.infer<typeof createBookSchema>;
