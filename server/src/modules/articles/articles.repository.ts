import type { ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { pool } from '../../config/db.js';
import type { CreateArticleInput, ListArticlesQuery } from './articles.schema.js';

export interface ArticleRow extends RowDataPacket {
  id: number;
  title: string;
  slug: string;
  category: string;
  summary: string;
  content: string;
  author_or_source: string;
  is_published: number;
  preview_image_url: string | null;
  diagram_url: string | null;
  pdf_url: string | null;
  published_at: string;
}

interface CountRow extends RowDataPacket {
  total: number;
}

export const articlesRepository = {
  async list(query: ListArticlesQuery): Promise<{ items: ArticleRow[]; total: number }> {
    const conditions: string[] = ['is_published = 1'];
    const params: (string | number)[] = [];

    if (query.category) {
      conditions.push('category = ?');
      params.push(query.category);
    }

    if (query.q && query.q.length > 0) {
      const likeTerm = `%${query.q}%`;
      conditions.push('(title LIKE ? OR summary LIKE ? OR author_or_source LIKE ?)');
      params.push(likeTerm, likeTerm, likeTerm);
    }

    const whereClause = `WHERE ${conditions.join(' AND ')}`;
    const offset = (query.page - 1) * query.limit;

    const [countRows] = await pool.execute<CountRow[]>(
      `SELECT COUNT(*) AS total FROM articles ${whereClause}`,
      params
    );
    const total = Number(countRows[0]?.total ?? 0);

    const [rows] = await pool.execute<ArticleRow[]>(
      `SELECT id, title, slug, category, summary, author_or_source, is_published, preview_image_url, diagram_url, pdf_url, published_at
       FROM articles
       ${whereClause}
       ORDER BY published_at DESC
       LIMIT ? OFFSET ?`,
      [...params, String(query.limit), String(offset)]
    );

    return { items: rows, total };
  },

  async findBySlug(slug: string): Promise<ArticleRow | null> {
    const [rows] = await pool.execute<ArticleRow[]>(
      `SELECT id, title, slug, category, summary, content, author_or_source, is_published, preview_image_url, diagram_url, pdf_url, published_at
       FROM articles
       WHERE slug = ? AND is_published = 1
       LIMIT 1`,
      [slug]
    );
    return rows[0] ?? null;
  },

  async create(input: CreateArticleInput): Promise<number> {
    const [result] = await pool.execute<ResultSetHeader>(
      `INSERT INTO articles (title, slug, category, summary, content, author_or_source, is_published, preview_image_url, diagram_url, pdf_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        input.title,
        input.slug,
        input.category,
        input.summary,
        input.content,
        input.authorOrSource,
        input.isPublished ? 1 : 0,
        input.previewImageUrl ?? null,
        input.diagramUrl ?? null,
        input.pdfUrl ?? null,
      ]
    );
    return result.insertId;
  },

  async setPublished(id: number, isPublished: boolean): Promise<boolean> {
    const [result] = await pool.execute<ResultSetHeader>(
      'UPDATE articles SET is_published = ? WHERE id = ?',
      [isPublished ? 1 : 0, id]
    );
    return result.affectedRows > 0;
  },
};
