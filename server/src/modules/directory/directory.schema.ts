import { z } from 'zod';

export const DIRECTORY_SECTIONS = [
  'raw_materials',
  'equipment_processing',
  'equipment_testing',
  'manufacturers',
  'products',
  'compounding_services',
  'laboratories',
] as const;

export type DirectorySection = (typeof DIRECTORY_SECTIONS)[number];

export const DIRECTORY_SORT_ALLOWLIST = {
  name_asc: 'name ASC',
  name_desc: 'name DESC',
  country_asc: 'country ASC, name ASC',
} as const;

export const directorySectionParamsSchema = z.object({
  section: z.enum(DIRECTORY_SECTIONS),
});

export const listDirectoryQuerySchema = z.object({
  subCategory: z.string().trim().max(120).optional(),
  country: z.string().trim().max(100).optional(),
  q: z.string().trim().max(120).optional(),
  sort: z.enum(['name_asc', 'name_desc', 'country_asc']).default('name_asc'),
  page: z.coerce.number().int().min(1).max(1000).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

export const createDirectoryEntrySchema = z.object({
  section: z.enum(DIRECTORY_SECTIONS),
  subCategory: z.string().trim().min(2).max(120),
  name: z.string().trim().min(2).max(255),
  organization: z.string().trim().min(2).max(255),
  country: z.string().trim().min(2).max(100),
  specsJson: z.record(z.union([z.string(), z.number(), z.boolean(), z.array(z.string())])).optional(),
  websiteUrl: z.string().trim().url().max(500).optional(),
  contactEmail: z.string().trim().email().max(255).optional(),
});

export type ListDirectoryQuery = z.infer<typeof listDirectoryQuerySchema>;
export type CreateDirectoryEntryInput = z.infer<typeof createDirectoryEntrySchema>;
