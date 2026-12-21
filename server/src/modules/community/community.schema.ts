import { z } from 'zod';

export const newsletterSchema = z.object({ email: z.string().trim().email().max(255) });

export const createInquirySchema = z.object({
  inquiryType: z.enum(['technical_support', 'contact', 'help', 'supplier', 'laboratory']),
  directoryEntryId: z.number().int().positive().optional(),
  name: z.string().trim().min(2).max(150),
  email: z.string().trim().email().max(255),
  organization: z.string().trim().max(200).optional(),
  subject: z.string().trim().min(3).max(255),
  message: z.string().trim().min(10).max(4000),
});

export const newsIdParamsSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const safeNewsImageSchema = z
  .string()
  .trim()
  .max(1_500_000)
  .refine(
    (val) =>
      val.startsWith('/assets/') ||
      val.startsWith('https://') ||
      /^data:image\/(webp|png|jpeg|jpg);base64,/.test(val),
    'Image must be a relative /assets/ path, https:// URL, or base64 image'
  );

export const createNewsSchema = z.object({
  title: z.string().trim().min(5).max(255),
  summary: z.string().trim().min(15).max(1000),
  content: z.string().trim().min(30).max(25000),
  eventDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD')
    .optional(),
  locationOrSource: z.string().trim().min(2).max(255),
  externalUrl: z.string().trim().url().max(500).optional(),
  imageUrl: safeNewsImageSchema.optional(),
});

export type CreateInquiryInput = z.infer<typeof createInquirySchema>;
export type CreateNewsInput = z.infer<typeof createNewsSchema>;
