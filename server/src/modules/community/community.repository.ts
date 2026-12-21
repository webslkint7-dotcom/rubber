import type { ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { pool } from '../../config/db.js';
import type { CreateInquiryInput, CreateNewsInput } from './community.schema.js';

export interface EventNewsRow extends RowDataPacket {
  id: number;
  type: 'event' | 'news';
  title: string;
  summary: string;
  content: string | null;
  event_date: string;
  location_or_source: string;
  external_url: string | null;
  image_url: string | null;
}

export const communityRepository = {
  async subscribe(email: string): Promise<void> {
    await pool.execute(
      'INSERT INTO newsletter_subscriptions (email) VALUES (?) ON DUPLICATE KEY UPDATE email = VALUES(email)',
      [email.toLowerCase()]
    );
  },
  async listByType(type: 'event' | 'news'): Promise<EventNewsRow[]> {
    const [rows] = await pool.execute<EventNewsRow[]>(
      `SELECT id, type, title, summary, content, event_date, location_or_source, external_url, image_url
       FROM events_and_news
       WHERE type = ?
       ORDER BY event_date DESC, id DESC`,
      [type]
    );
    return rows;
  },

  async findNewsById(id: number): Promise<EventNewsRow | null> {
    const [rows] = await pool.execute<EventNewsRow[]>(
      `SELECT id, type, title, summary, content, event_date, location_or_source, external_url, image_url
       FROM events_and_news
       WHERE id = ? AND type = 'news'
       LIMIT 1`,
      [id]
    );
    return rows[0] ?? null;
  },

  async createNews(input: CreateNewsInput): Promise<number> {
    const publishDate = input.eventDate ?? new Date().toISOString().slice(0, 10);
    const [result] = await pool.execute<ResultSetHeader>(
      `INSERT INTO events_and_news (type, title, summary, content, event_date, location_or_source, external_url, image_url)
       VALUES ('news', ?, ?, ?, ?, ?, ?, ?)`,
      [
        input.title,
        input.summary,
        input.content,
        publishDate,
        input.locationOrSource,
        input.externalUrl ?? null,
        input.imageUrl ?? '/assets/images/Natural_rubber_sheets_on_table_e71c5ce5.webp',
      ]
    );
    return result.insertId;
  },

  async createInquiry(input: CreateInquiryInput, userId?: number): Promise<number> {
    const [result] = await pool.execute<ResultSetHeader>(
      `INSERT INTO inquiries (inquiry_type, user_id, directory_entry_id, name, email, organization, subject, message)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        input.inquiryType,
        userId ?? null,
        input.directoryEntryId ?? null,
        input.name,
        input.email,
        input.organization ?? null,
        input.subject,
        input.message,
      ]
    );
    return result.insertId;
  },
};
