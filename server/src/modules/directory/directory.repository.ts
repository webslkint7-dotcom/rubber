import type { ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { pool } from '../../config/db.js';
import {
  DIRECTORY_SORT_ALLOWLIST,
  type CreateDirectoryEntryInput,
  type DirectorySection,
  type ListDirectoryQuery,
} from './directory.schema.js';

export interface DirectoryEntryRow extends RowDataPacket {
  id: number;
  section: DirectorySection;
  sub_category: string;
  name: string;
  organization: string;
  country: string;
  specs_json: Record<string, unknown> | null;
  website_url: string | null;
  contact_email: string | null;
  image_url: string | null;
}

interface CountRow extends RowDataPacket {
  total: number;
}

interface FacetValueRow extends RowDataPacket {
  value: string;
  item_count: number;
}

export const directoryRepository = {
  async listBySection(section: DirectorySection, query: ListDirectoryQuery) {
    const conditions: string[] = ['section = ?'];
    const params: string[] = [section];

    if (query.subCategory) {
      conditions.push('sub_category = ?');
      params.push(query.subCategory);
    }

    if (query.country) {
      conditions.push('country = ?');
      params.push(query.country);
    }

    if (query.q && query.q.length > 0) {
      const likeTerm = `%${query.q}%`;
      conditions.push('(name LIKE ? OR organization LIKE ? OR country LIKE ? OR sub_category LIKE ?)');
      params.push(likeTerm, likeTerm, likeTerm, likeTerm);
    }

    const whereClause = conditions.join(' AND ');
    const orderBy = DIRECTORY_SORT_ALLOWLIST[query.sort];
    const offset = (query.page - 1) * query.limit;

    const [countRows] = await pool.execute<CountRow[]>(
      `SELECT COUNT(*) AS total FROM directory_entries WHERE ${whereClause}`,
      params
    );
    const total = Number(countRows[0]?.total ?? 0);

    const [rows] = await pool.execute<DirectoryEntryRow[]>(
      `SELECT id, section, sub_category, name, organization, country, specs_json, website_url, contact_email, image_url
       FROM directory_entries
       WHERE ${whereClause}
       ORDER BY ${orderBy}
       LIMIT ? OFFSET ?`,
      [...params, String(query.limit), String(offset)]
    );

    const [subCategories] = await pool.execute<FacetValueRow[]>(
      `SELECT sub_category AS value, COUNT(*) AS item_count
       FROM directory_entries
       WHERE section = ?
       GROUP BY sub_category
       ORDER BY sub_category ASC`,
      [section]
    );

    const [countries] = await pool.execute<FacetValueRow[]>(
      `SELECT country AS value, COUNT(*) AS item_count
       FROM directory_entries
       WHERE section = ?
       GROUP BY country
       ORDER BY country ASC`,
      [section]
    );

    return {
      items: rows,
      total,
      facets: { subCategories, countries },
    };
  },

  async create(input: CreateDirectoryEntryInput): Promise<number> {
    const [result] = await pool.execute<ResultSetHeader>(
      `INSERT INTO directory_entries (section, sub_category, name, organization, country, specs_json, website_url, contact_email)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        input.section,
        input.subCategory,
        input.name,
        input.organization,
        input.country,
        input.specsJson ? JSON.stringify(input.specsJson) : null,
        input.websiteUrl ?? null,
        input.contactEmail ?? null,
      ]
    );
    return result.insertId;
  },
};
