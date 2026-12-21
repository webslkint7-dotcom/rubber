import { z } from 'zod';

export const SORT_ALLOWLIST = {
  title_asc: 'title ASC',
  price_asc: 'price_lkr ASC',
  price_desc: 'price_lkr DESC',
  newest: 'created_at DESC',
} as const;

export type BookSortKey = keyof typeof SORT_ALLOWLIST;

export const listBooksQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  inStock: z.enum(['true', 'false']).optional(),
  delivery: z.enum(['true', 'false']).optional(),
  collection: z.enum(['true', 'false']).optional(),
  minPrice: z.coerce.number().min(0).max(1000000).optional(),
  maxPrice: z.coerce.number().min(0).max(1000000).optional(),
  brand: z.string().trim().max(300).optional(),
  publisher: z.string().trim().max(300).optional(),
  sort: z.enum(['title_asc', 'price_asc', 'price_desc', 'newest']).default('title_asc'),
  page: z.coerce.number().int().min(1).max(1000).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

export const bookIdParamsSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const wishlistBookIdParamsSchema = z.object({
  bookId: z.coerce.number().int().positive(),
});

export const wishlistBodySchema = z.object({
  bookId: z.number().int().positive(),
});

export const cartUpsertSchema = z.object({
  bookId: z.number().int().positive(),
  quantity: z.number().int().min(0).max(99),
});

export const checkoutSchema = z
  .object({
    items: z
      .array(
        z.object({
          bookId: z.number().int().positive(),
          quantity: z.number().int().min(1).max(50),
        })
      )
      .min(1, 'At least one book is required for checkout')
      .max(30),
    fulfillmentType: z.enum(['delivery', 'collection']),
    shippingAddress: z.string().trim().max(500).optional(),
    contactPhone: z
      .string()
      .trim()
      .min(7, 'Valid contact phone number required')
      .max(40),
  })
  .refine(
    (data) =>
      data.fulfillmentType === 'collection' ||
      (data.shippingAddress !== undefined && data.shippingAddress.length >= 5),
    {
      message: 'Shipping address is required for delivery orders',
      path: ['shippingAddress'],
    }
  );

export type ListBooksQuery = z.infer<typeof listBooksQuerySchema>;
export type CheckoutInput = z.infer<typeof checkoutSchema>;
