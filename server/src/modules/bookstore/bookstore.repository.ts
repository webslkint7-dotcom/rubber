import type { ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { pool } from '../../config/db.js';
import { AppError } from '../../middleware/errorHandler.js';
import {
  SORT_ALLOWLIST,
  type CheckoutInput,
  type ListBooksQuery,
} from './bookstore.schema.js';

export interface BookRow extends RowDataPacket {
  id: number;
  title: string;
  author: string;
  publisher: string;
  brand: string;
  isbn: string;
  category: string;
  price_lkr: string;
  stock_qty: number;
  delivery_available: number;
  collection_available: number;
  cover_url: string | null;
  description: string;
}

export interface FacetRow extends RowDataPacket {
  name: string;
  item_count: number;
}

export interface WishlistItemRow extends RowDataPacket {
  book_id: number;
  title: string;
  author: string;
  price_lkr: string;
  stock_qty: number;
  cover_url: string | null;
}

export interface CartItemRow extends RowDataPacket {
  book_id: number;
  quantity: number;
  title: string;
  author: string;
  price_lkr: string;
  stock_qty: number;
  cover_url: string | null;
}

export interface OrderRow extends RowDataPacket {
  id: number;
  status: string;
  fulfillment_type: string;
  total_lkr: string;
  created_at: string;
}

interface CountRow extends RowDataPacket {
  total: number;
}

function splitCsvFilter(value?: string): string[] {
  if (!value) return [];
  return value
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean)
    .slice(0, 20);
}

export const bookstoreRepository = {
  async listBooks(query: ListBooksQuery) {
    const conditions: string[] = [];
    const params: (string | number)[] = [];

    if (query.q && query.q.length > 0) {
      const likeTerm = `%${query.q}%`;
      conditions.push(
        '(title LIKE ? OR author LIKE ? OR publisher LIKE ? OR category LIKE ? OR isbn LIKE ? OR brand LIKE ?)'
      );
      params.push(likeTerm, likeTerm, likeTerm, likeTerm, likeTerm, likeTerm);
    }

    if (query.inStock === 'true') {
      conditions.push('stock_qty > 0');
    }
    if (query.delivery === 'true') {
      conditions.push('delivery_available = 1');
    }
    if (query.collection === 'true') {
      conditions.push('collection_available = 1');
    }
    if (query.minPrice !== undefined) {
      conditions.push('price_lkr >= ?');
      params.push(query.minPrice);
    }
    if (query.maxPrice !== undefined) {
      conditions.push('price_lkr <= ?');
      params.push(query.maxPrice);
    }

    const brands = splitCsvFilter(query.brand);
    if (brands.length > 0) {
      conditions.push(`brand IN (${brands.map(() => '?').join(', ')})`);
      params.push(...brands);
    }

    const publishers = splitCsvFilter(query.publisher);
    if (publishers.length > 0) {
      conditions.push(`publisher IN (${publishers.map(() => '?').join(', ')})`);
      params.push(...publishers);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const orderBy = SORT_ALLOWLIST[query.sort];
    const offset = (query.page - 1) * query.limit;

    const [countRows] = await pool.execute<CountRow[]>(
      `SELECT COUNT(*) AS total FROM books ${whereClause}`,
      params
    );
    const total = Number(countRows[0]?.total ?? 0);

    const [rows] = await pool.execute<BookRow[]>(
      `SELECT id, title, author, publisher, brand, isbn, category, price_lkr, stock_qty,
              delivery_available, collection_available, cover_url, description
       FROM books
       ${whereClause}
       ORDER BY ${orderBy}
       LIMIT ? OFFSET ?`,
      [...params, String(query.limit), String(offset)]
    );

    const [brandFacets] = await pool.execute<FacetRow[]>(
      'SELECT brand AS name, COUNT(*) AS item_count FROM books GROUP BY brand ORDER BY brand ASC'
    );
    const [publisherFacets] = await pool.execute<FacetRow[]>(
      'SELECT publisher AS name, COUNT(*) AS item_count FROM books GROUP BY publisher ORDER BY publisher ASC'
    );

    return {
      items: rows,
      total,
      facets: {
        brands: brandFacets,
        publishers: publisherFacets,
      },
    };
  },

  async findById(id: number): Promise<BookRow | null> {
    const [rows] = await pool.execute<BookRow[]>(
      `SELECT id, title, author, publisher, brand, isbn, category, price_lkr, stock_qty,
              delivery_available, collection_available, cover_url, description
       FROM books
       WHERE id = ?
       LIMIT 1`,
      [id]
    );
    return rows[0] ?? null;
  },

  async listWishlist(userId: number): Promise<WishlistItemRow[]> {
    const [rows] = await pool.execute<WishlistItemRow[]>(
      `SELECT w.book_id, b.title, b.author, b.price_lkr, b.stock_qty, b.cover_url
       FROM wishlist_items w
       INNER JOIN books b ON b.id = w.book_id
       WHERE w.user_id = ?
       ORDER BY w.created_at DESC`,
      [userId]
    );
    return rows;
  },

  async addToWishlist(userId: number, bookId: number): Promise<void> {
    await pool.execute<ResultSetHeader>(
      'INSERT IGNORE INTO wishlist_items (user_id, book_id) VALUES (?, ?)',
      [userId, bookId]
    );
  },

  async removeFromWishlist(userId: number, bookId: number): Promise<void> {
    await pool.execute<ResultSetHeader>(
      'DELETE FROM wishlist_items WHERE user_id = ? AND book_id = ?',
      [userId, bookId]
    );
  },

  async listCart(userId: number): Promise<CartItemRow[]> {
    const [rows] = await pool.execute<CartItemRow[]>(
      `SELECT c.book_id, c.quantity, b.title, b.author, b.price_lkr, b.stock_qty, b.cover_url
       FROM cart_items c
       INNER JOIN books b ON b.id = c.book_id
       WHERE c.user_id = ?
       ORDER BY c.updated_at DESC`,
      [userId]
    );
    return rows;
  },

  async upsertCartItem(userId: number, bookId: number, quantity: number): Promise<void> {
    if (quantity === 0) {
      await pool.execute<ResultSetHeader>(
        'DELETE FROM cart_items WHERE user_id = ? AND book_id = ?',
        [userId, bookId]
      );
      return;
    }

    await pool.execute<ResultSetHeader>(
      `INSERT INTO cart_items (user_id, book_id, quantity)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE quantity = VALUES(quantity)`,
      [userId, bookId, quantity]
    );
  },

  async removeCartItem(userId: number, bookId: number): Promise<void> {
    await pool.execute<ResultSetHeader>(
      'DELETE FROM cart_items WHERE user_id = ? AND book_id = ?',
      [userId, bookId]
    );
  },

  async listOrdersByUser(userId: number): Promise<OrderRow[]> {
    const [rows] = await pool.execute<OrderRow[]>(
      `SELECT id, status, fulfillment_type, total_lkr, created_at
       FROM orders
       WHERE user_id = ?
       ORDER BY created_at DESC`,
      [userId]
    );
    return rows;
  },

  /**
   * Server-authoritative transactional checkout:
   * Locks book rows with FOR UPDATE, validates stock & fulfillment,
   * computes all prices & totals on the server, decrements stock, and clears cart.
   */
  async executeTransactionalCheckout(userId: number, input: CheckoutInput) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      // Deduplicate requested bookIds in case of duplicate payload entries
      const mergedItems = new Map<number, number>();
      for (const item of input.items) {
        mergedItems.set(item.bookId, (mergedItems.get(item.bookId) ?? 0) + item.quantity);
      }
      const bookIds = Array.from(mergedItems.keys());
      const placeholders = bookIds.map(() => '?').join(', ');

      const [lockedBooks] = await conn.execute<BookRow[]>(
        `SELECT id, title, price_lkr, stock_qty, delivery_available, collection_available
         FROM books
         WHERE id IN (${placeholders})
         FOR UPDATE`,
        bookIds
      );

      const bookMap = new Map(lockedBooks.map((b) => [b.id, b]));
      let totalLkr = 0;

      const verifiedLines: Array<{
        bookId: number;
        quantity: number;
        unitPriceLkr: number;
        subtotalLkr: number;
      }> = [];

      for (const [bookId, quantity] of mergedItems.entries()) {
        const book = bookMap.get(bookId);
        if (!book) {
          throw new AppError(404, `Book #${bookId} does not exist`, 'BOOK_NOT_FOUND');
        }
        if (book.stock_qty < quantity) {
          throw new AppError(
            409,
            `Insufficient stock for "${book.title}" (available: ${book.stock_qty})`,
            'INSUFFICIENT_STOCK'
          );
        }
        if (input.fulfillmentType === 'delivery' && !book.delivery_available) {
          throw new AppError(
            400,
            `"${book.title}" is not available for delivery`,
            'FULFILLMENT_UNAVAILABLE'
          );
        }
        if (input.fulfillmentType === 'collection' && !book.collection_available) {
          throw new AppError(
            400,
            `"${book.title}" is not available for store collection`,
            'FULFILLMENT_UNAVAILABLE'
          );
        }

        const unitPriceLkr = Number(book.price_lkr);
        const subtotalLkr = Number((unitPriceLkr * quantity).toFixed(2));
        totalLkr = Number((totalLkr + subtotalLkr).toFixed(2));

        verifiedLines.push({ bookId, quantity, unitPriceLkr, subtotalLkr });
      }

      const [orderResult] = await conn.execute<ResultSetHeader>(
        `INSERT INTO orders (user_id, status, fulfillment_type, total_lkr, shipping_address, contact_phone)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          userId,
          'confirmed',
          input.fulfillmentType,
          totalLkr.toFixed(2),
          input.fulfillmentType === 'delivery' ? (input.shippingAddress ?? null) : null,
          input.contactPhone,
        ]
      );
      const orderId = orderResult.insertId;

      for (const line of verifiedLines) {
        await conn.execute<ResultSetHeader>(
          `INSERT INTO order_items (order_id, book_id, quantity, unit_price_lkr, subtotal_lkr)
           VALUES (?, ?, ?, ?, ?)`,
          [
            orderId,
            line.bookId,
            line.quantity,
            line.unitPriceLkr.toFixed(2),
            line.subtotalLkr.toFixed(2),
          ]
        );

        await conn.execute<ResultSetHeader>(
          'UPDATE books SET stock_qty = stock_qty - ? WHERE id = ?',
          [line.quantity, line.bookId]
        );
      }

      await conn.execute<ResultSetHeader>('DELETE FROM cart_items WHERE user_id = ?', [userId]);

      await conn.commit();

      return {
        orderId,
        status: 'confirmed',
        fulfillmentType: input.fulfillmentType,
        totalLkr,
        itemCount: verifiedLines.reduce((acc, l) => acc + l.quantity, 0),
      };
    } catch (error) {
      await conn.rollback();
      throw error;
    } finally {
      conn.release();
    }
  },
};
