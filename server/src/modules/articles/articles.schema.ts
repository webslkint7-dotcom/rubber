import { z } from 'zod';

export const ARTICLE_CATEGORIES = [
  'rubber_technology',
  'compounding',
  'testing_characterization',
  'compliance',
  'sustainability',
] as const;

export type ArticleCategory = (typeof ARTICLE_CATEGORIES)[number];

const safeAssetOrHttpsUrl = z
  .string()
  .trim()
  .max(500)
  .refine(
    (val) => val.startsWith('/assets/') || val.startsWith('https://'),
    'URL must be a relative /assets/ path or an https:// URL'
  );

export const listArticlesQuerySchema = z.object({
  category: z.enum(ARTICLE_CATEGORIES).optional(),
  q: z.string().trim().max(120).optional(),
  page: z.coerce.number().int().min(1).max(1000).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

export const slugParamsSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(255)
    .regex(/^[a-z0-9-]+$/, 'Invalid article slug format'),
});

export const createArticleSchema = z.object({
  title: z.string().trim().min(5).max(255),
  slug: z
    .string()
    .trim()
    .min(3)
    .max(255)
    .regex(/^[a-z0-9-]+$/, 'Slug must contain only lowercase letters, numbers, and hyphens'),
  category: z.enum(ARTICLE_CATEGORIES),
  summary: z.string().trim().min(20).max(2000),
  content: z.string().trim().min(50).max(50000),
  authorOrSource: z.string().trim().min(2).max(200).default('RubberNeu Editorial'),
  isPublished: z.boolean().default(true),
  previewImageUrl: safeAssetOrHttpsUrl.optional(),
  diagramUrl: safeAssetOrHttpsUrl.optional(),
  pdfUrl: safeAssetOrHttpsUrl.optional(),
});

export const articleIdParamsSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const togglePublishSchema = z.object({
  isPublished: z.boolean(),
});

export type ListArticlesQuery = z.infer<typeof listArticlesQuerySchema>;
export type CreateArticleInput = z.infer<typeof createArticleSchema>;
