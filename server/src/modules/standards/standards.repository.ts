import type { RowDataPacket } from 'mysql2/promise';
import { pool } from '../../config/db.js';

export interface StandardRow extends RowDataPacket {
  id: number;
  standard_body: string;
  code: string;
  title: string;
  description: string;
  related_category: string;
  official_url: string | null;
}

export const standardsRepository = {
  async list(body?: string, q?: string): Promise<StandardRow[]> {
    const conditions: string[] = [];
    const params: string[] = [];

    if (body) {
      conditions.push('standard_body = ?');
      params.push(body);
    }

    if (q) {
      const likeTerm = `%${q}%`;
      conditions.push('(code LIKE ? OR title LIKE ? OR description LIKE ? OR related_category LIKE ?)');
      params.push(likeTerm, likeTerm, likeTerm, likeTerm);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const [rows] = await pool.execute<StandardRow[]>(
      `SELECT id, standard_body, code, title, description, related_category, official_url
       FROM standards
       ${whereClause}
       ORDER BY standard_body ASC, code ASC`,
      params
    );
    return rows;
  },
};
