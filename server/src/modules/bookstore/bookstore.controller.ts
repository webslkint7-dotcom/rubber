import type { NextFunction, Request, Response } from 'express';
import { bookstoreService } from './bookstore.service.js';
import type { CheckoutInput, ListBooksQuery } from './bookstore.schema.js';

export const bookstoreController = {
  async list(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const query = req.query as unknown as ListBooksQuery;
      const result = await bookstoreService.listBooks(query);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  },

  async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = Number(req.params.id);
      const book = await bookstoreService.getBookById(id);
      res.status(200).json({ success: true, data: book });
    } catch (error) {
      next(error);
    }
  },

  async listWishlist(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const items = await bookstoreService.listWishlist(req.user!.id);
      res.status(200).json({ success: true, data: items });
    } catch (error) {
      next(error);
    }
  },

  async addToWishlist(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { bookId } = req.body as { bookId: number };
      const items = await bookstoreService.addToWishlist(req.user!.id, bookId);
      res.status(201).json({ success: true, data: items });
    } catch (error) {
      next(error);
    }
  },

  async removeFromWishlist(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const bookId = Number(req.params.bookId);
      const items = await bookstoreService.removeFromWishlist(req.user!.id, bookId);
      res.status(200).json({ success: true, data: items });
    } catch (error) {
      next(error);
    }
  },

  async listCart(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const items = await bookstoreService.listCart(req.user!.id);
      res.status(200).json({ success: true, data: items });
    } catch (error) {
      next(error);
    }
  },

  async upsertCartItem(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { bookId, quantity } = req.body as { bookId: number; quantity: number };
      const items = await bookstoreService.upsertCartItem(req.user!.id, bookId, quantity);
      res.status(200).json({ success: true, data: items });
    } catch (error) {
      next(error);
    }
  },

  async removeCartItem(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const bookId = Number(req.params.bookId);
      const items = await bookstoreService.removeCartItem(req.user!.id, bookId);
      res.status(200).json({ success: true, data: items });
    } catch (error) {
      next(error);
    }
  },

  async checkout(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const input = req.body as CheckoutInput;
      const order = await bookstoreService.checkout(req.user!.id, input);
      res.status(201).json({ success: true, data: order });
    } catch (error) {
      next(error);
    }
  },

  async listOrders(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const orders = await bookstoreService.listOrders(req.user!.id);
      res.status(200).json({ success: true, data: orders });
    } catch (error) {
      next(error);
    }
  },
};
