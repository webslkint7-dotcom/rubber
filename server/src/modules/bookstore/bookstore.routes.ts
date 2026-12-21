import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import { validateSchema } from '../../middleware/validateSchema.js';
import { bookstoreController } from './bookstore.controller.js';
import {
  bookIdParamsSchema,
  cartUpsertSchema,
  checkoutSchema,
  listBooksQuerySchema,
  wishlistBodySchema,
  wishlistBookIdParamsSchema,
} from './bookstore.schema.js';

export const bookstoreRouter = Router();

// Public catalog & search
bookstoreRouter.get('/books', validateSchema({ query: listBooksQuerySchema }), bookstoreController.list);
bookstoreRouter.get('/books/:id', validateSchema({ params: bookIdParamsSchema }), bookstoreController.getById);

// Authenticated user-owned wishlist
bookstoreRouter.get('/wishlist', authenticate, bookstoreController.listWishlist);
bookstoreRouter.post('/wishlist', authenticate, validateSchema({ body: wishlistBodySchema }), bookstoreController.addToWishlist);
bookstoreRouter.delete(
  '/wishlist/:bookId',
  authenticate,
  validateSchema({ params: wishlistBookIdParamsSchema }),
  bookstoreController.removeFromWishlist
);

// Authenticated user-owned cart
bookstoreRouter.get('/cart', authenticate, bookstoreController.listCart);
bookstoreRouter.put('/cart', authenticate, validateSchema({ body: cartUpsertSchema }), bookstoreController.upsertCartItem);
bookstoreRouter.delete(
  '/cart/:bookId',
  authenticate,
  validateSchema({ params: wishlistBookIdParamsSchema }),
  bookstoreController.removeCartItem
);

// Authenticated server-authoritative transactional checkout & order history
bookstoreRouter.post('/checkout', authenticate, validateSchema({ body: checkoutSchema }), bookstoreController.checkout);
bookstoreRouter.get('/orders', authenticate, bookstoreController.listOrders);
