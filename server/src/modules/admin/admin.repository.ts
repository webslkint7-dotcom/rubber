import type { ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { pool } from '../../config/db.js';
import type { CreateBookInput } from './admin.schema.js';

interface CountRow extends RowDataPacket {
  cnt: number;
}

export const adminRepository = {
  async getOverviewCounts() {
    const [[books], [orders], [articles], [directory], [openInquiries], [users]] = await Promise.all([
      pool.execute<CountRow[]>('SELECT COUNT(*) AS cnt FROM books'),
      pool.execute<CountRow[]>('SELECT COUNT(*) AS cnt FROM orders'),
      pool.execute<CountRow[]>('SELECT COUNT(*) AS cnt FROM articles'),
      pool.execute<CountRow[]>('SELECT COUNT(*) AS cnt FROM directory_entries'),
      pool.execute<CountRow[]>("SELECT COUNT(*) AS cnt FROM inquiries WHERE status != 'resolved'"),
      pool.execute<CountRow[]>('SELECT COUNT(*) AS cnt FROM users'),
    ]);

    return {
      booksCount: Number(books[0]?.cnt ?? 0),
      ordersCount: Number(orders[0]?.cnt ?? 0),
      articlesCount: Number(articles[0]?.cnt ?? 0),
      directoryCount: Number(directory[0]?.cnt ?? 0),
      openInquiriesCount: Number(openInquiries[0]?.cnt ?? 0),
      usersCount: Number(users[0]?.cnt ?? 0),
    };
  },

  async listOrders() {
    const [rows] = await pool.execute<RowDataPacket[]>(
      `SELECT o.id, o.status, o.fulfillment_type, o.total_lkr, o.contact_phone, o.created_at,
              u.full_name AS customer_name, u.email AS customer_email
       FROM orders o
       INNER JOIN users u ON u.id = o.user_id
       ORDER BY o.created_at DESC
       LIMIT 100`
    );
    return rows;
  },

  async updateOrderStatus(orderId: number, status: string): Promise<boolean> {
    const [result] = await pool.execute<ResultSetHeader>(
      'UPDATE orders SET status = ? WHERE id = ?',
      [status, orderId]
    );
    return result.affectedRows > 0;
  },

  async listInquiries() {
    const [rows] = await pool.execute<RowDataPacket[]>(
      `SELECT id, inquiry_type, name, email, organization, subject, message, status, created_at
       FROM inquiries
       ORDER BY created_at DESC
       LIMIT 100`
    );
    return rows;
  },

  async updateInquiryStatus(inquiryId: number, status: string): Promise<boolean> {
    const [result] = await pool.execute<ResultSetHeader>(
      'UPDATE inquiries SET status = ? WHERE id = ?',
      [status, inquiryId]
    );
    return result.affectedRows > 0;
  },

  async createBook(input: CreateBookInput): Promise<number> {
    const [result] = await pool.execute<ResultSetHeader>(
      `INSERT INTO books (title, author, publisher, brand, isbn, category, price_lkr, stock_qty,
                          delivery_available, collection_available, description)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        input.title,
        input.author,
        input.publisher,
        input.brand,
        input.isbn,
        input.category,
        input.priceLkr.toFixed(2),
        input.stockQty,
        input.deliveryAvailable ? 1 : 0,
        input.collectionAvailable ? 1 : 0,
        input.description,
      ]
    );
    return result.insertId;
  },

  async updateBookStock(bookId: number, stockQty: number, priceLkr?: number): Promise<boolean> {
    if (priceLkr !== undefined) {
      const [result] = await pool.execute<ResultSetHeader>(
        'UPDATE books SET stock_qty = ?, price_lkr = ? WHERE id = ?',
        [stockQty, priceLkr.toFixed(2), bookId]
      );
      return result.affectedRows > 0;
    }

    const [result] = await pool.execute<ResultSetHeader>(
      'UPDATE books SET stock_qty = ? WHERE id = ?',
      [stockQty, bookId]
    );
    return result.affectedRows > 0;
  },

  async listBooks() {
    const [rows] = await pool.execute<RowDataPacket[]>(
      `SELECT id, title, author, publisher, brand, isbn, category, price_lkr, stock_qty
       FROM books
       ORDER BY id DESC
       LIMIT 200`
    );
    return rows;
  },

  async deleteBook(bookId: number): Promise<boolean> {
    const [result] = await pool.execute<ResultSetHeader>('DELETE FROM books WHERE id = ?', [bookId]);
    return result.affectedRows > 0;
  },

  async listUsers() {
    const [rows] = await pool.execute<RowDataPacket[]>(
      `SELECT id, full_name, email, role, approval_status, created_at
       FROM users
       ORDER BY created_at DESC
       LIMIT 200`
    );
    return rows;
  },

  async updateUserRole(userId: number, role: string): Promise<boolean> {
    const [result] = await pool.execute<ResultSetHeader>(
      'UPDATE users SET role = ? WHERE id = ?',
      [role, userId]
    );
    return result.affectedRows > 0;
  },

  async updateUserApproval(userId: number, approvalStatus: string): Promise<boolean> {
    const [result] = await pool.execute<ResultSetHeader>(
      'UPDATE users SET approval_status = ? WHERE id = ?',
      [approvalStatus, userId]
    );
    return result.affectedRows > 0;
  },

  async deleteArticle(articleId: number): Promise<boolean> {
    const [result] = await pool.execute<ResultSetHeader>('DELETE FROM articles WHERE id = ?', [
      articleId,
    ]);
    return result.affectedRows > 0;
  },

  async deleteDirectoryEntry(entryId: number): Promise<boolean> {
    const [result] = await pool.execute<ResultSetHeader>(
      'DELETE FROM directory_entries WHERE id = ?',
      [entryId]
    );
    return result.affectedRows > 0;
  },
};
