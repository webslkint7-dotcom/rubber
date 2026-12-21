import { AppError } from '../../middleware/errorHandler.js';
import { bookstoreRepository } from './bookstore.repository.js';
import type { CheckoutInput, ListBooksQuery } from './bookstore.schema.js';

export const bookstoreService = {
  async listBooks(query: ListBooksQuery) {
    const { items, total, facets } = await bookstoreRepository.listBooks(query);
    return {
      items,
      facets,
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / query.limit)),
      },
    };
  },

  async getBookById(id: number) {
    const book = await bookstoreRepository.findById(id);
    if (!book) {
      throw new AppError(404, 'Book not found', 'BOOK_NOT_FOUND');
    }
    return book;
  },

  async listWishlist(userId: number) {
    return bookstoreRepository.listWishlist(userId);
  },

  async addToWishlist(userId: number, bookId: number) {
    const book = await bookstoreRepository.findById(bookId);
    if (!book) {
      throw new AppError(404, 'Book not found', 'BOOK_NOT_FOUND');
    }
    await bookstoreRepository.addToWishlist(userId, bookId);
    return bookstoreRepository.listWishlist(userId);
  },

  async removeFromWishlist(userId: number, bookId: number) {
    await bookstoreRepository.removeFromWishlist(userId, bookId);
    return bookstoreRepository.listWishlist(userId);
  },

  async listCart(userId: number) {
    return bookstoreRepository.listCart(userId);
  },

  async upsertCartItem(userId: number, bookId: number, quantity: number) {
    const book = await bookstoreRepository.findById(bookId);
    if (!book) {
      throw new AppError(404, 'Book not found', 'BOOK_NOT_FOUND');
    }
    if (quantity > book.stock_qty) {
      throw new AppError(409, `Only ${book.stock_qty} copies available in stock`, 'INSUFFICIENT_STOCK');
    }
    await bookstoreRepository.upsertCartItem(userId, bookId, quantity);
    return bookstoreRepository.listCart(userId);
  },

  async removeCartItem(userId: number, bookId: number) {
    await bookstoreRepository.removeCartItem(userId, bookId);
    return bookstoreRepository.listCart(userId);
  },

  async checkout(userId: number, input: CheckoutInput) {
    return bookstoreRepository.executeTransactionalCheckout(userId, input);
  },

  async listOrders(userId: number) {
    return bookstoreRepository.listOrdersByUser(userId);
  },
};
