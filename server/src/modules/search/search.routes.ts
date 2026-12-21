import type { NextFunction, Request, Response } from 'express';
import { Router } from 'express';
import type { RowDataPacket } from 'mysql2/promise';
import { z } from 'zod';
import { pool } from '../../config/db.js';
import { validateSchema } from '../../middleware/validateSchema.js';

const searchQuerySchema = z.object({
  q: z.string().trim().min(1).max(120),
  type: z
    .enum(['all', 'articles', 'books', 'directory', 'standards', 'community'])
    .default('all'),
});

export const searchRouter = Router();

searchRouter.get(
  '/',
  validateSchema({ query: searchQuerySchema }),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { q, type } = req.query as unknown as z.infer<typeof searchQuerySchema>;
      const likeTerm = `%${q}%`;

      const [articles, books, directory, standards, community] = await Promise.all([
        type === 'all' || type === 'articles'
          ? pool
              .execute<RowDataPacket[]>(
                `SELECT id, title, slug, category, summary, author_or_source, published_at
                 FROM articles
                 WHERE is_published = 1 AND (title LIKE ? OR summary LIKE ? OR author_or_source LIKE ?)
                 ORDER BY published_at DESC LIMIT 12`,
                [likeTerm, likeTerm, likeTerm]
              )
              .then(([rows]) => rows)
          : Promise.resolve([]),
        type === 'all' || type === 'books'
          ? pool
              .execute<RowDataPacket[]>(
                `SELECT id, title, author, publisher, brand, isbn, category, price_lkr, stock_qty
                 FROM books
                 WHERE title LIKE ? OR author LIKE ? OR publisher LIKE ? OR isbn LIKE ? OR brand LIKE ?
                 ORDER BY title ASC LIMIT 12`,
                [likeTerm, likeTerm, likeTerm, likeTerm, likeTerm]
              )
              .then(([rows]) => rows)
          : Promise.resolve([]),
        type === 'all' || type === 'directory'
          ? pool
              .execute<RowDataPacket[]>(
                `SELECT id, section, sub_category, name, organization, country
                 FROM directory_entries
                 WHERE name LIKE ? OR organization LIKE ? OR sub_category LIKE ? OR country LIKE ?
                 ORDER BY name ASC LIMIT 12`,
                [likeTerm, likeTerm, likeTerm, likeTerm]
              )
              .then(([rows]) => rows)
          : Promise.resolve([]),
        type === 'all' || type === 'standards'
          ? pool
              .execute<RowDataPacket[]>(
                `SELECT id, standard_body, code, title, related_category, official_url
                 FROM standards
                 WHERE code LIKE ? OR title LIKE ? OR description LIKE ? OR related_category LIKE ?
                 ORDER BY standard_body ASC, code ASC LIMIT 12`,
                [likeTerm, likeTerm, likeTerm, likeTerm]
              )
              .then(([rows]) => rows)
          : Promise.resolve([]),
        type === 'all' || type === 'community'
          ? pool
              .execute<RowDataPacket[]>(
                `SELECT id, type, title, summary, event_date, location_or_source, external_url
                 FROM events_and_news
                 WHERE title LIKE ? OR summary LIKE ? OR location_or_source LIKE ?
                 ORDER BY event_date DESC LIMIT 12`,
                [likeTerm, likeTerm, likeTerm]
              )
              .then(([rows]) => rows)
          : Promise.resolve([]),
      ]);

      res.status(200).json({
        success: true,
        data: { articles, books, directory, standards, community },
      });
    } catch (error) {
      next(error);
    }
  }
);
