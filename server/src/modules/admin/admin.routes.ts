import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/auth.js';
import { validateSchema } from '../../middleware/validateSchema.js';
import { adminController } from './admin.controller.js';
import {
  createBookSchema,
  idParamsSchema,
  updateBookStockSchema,
  updateInquiryStatusSchema,
  updateOrderStatusSchema,
  updateUserApprovalSchema,
  updateUserRoleSchema,
} from './admin.schema.js';

export const adminRouter = Router();

// All admin routes strictly enforce authentication + admin role
adminRouter.use(authenticate, requireRole('admin'));

adminRouter.get('/overview', adminController.getOverview);
adminRouter.get('/orders', adminController.listOrders);
adminRouter.patch(
  '/orders/:id/status',
  validateSchema({ params: idParamsSchema, body: updateOrderStatusSchema }),
  adminController.updateOrderStatus
);

adminRouter.get('/inquiries', adminController.listInquiries);
adminRouter.patch(
  '/inquiries/:id/status',
  validateSchema({ params: idParamsSchema, body: updateInquiryStatusSchema }),
  adminController.updateInquiryStatus
);

adminRouter.get('/books', adminController.listBooks);
adminRouter.post('/books', validateSchema({ body: createBookSchema }), adminController.createBook);
adminRouter.patch(
  '/books/:id/stock',
  validateSchema({ params: idParamsSchema, body: updateBookStockSchema }),
  adminController.updateBookStock
);
adminRouter.delete(
  '/books/:id',
  validateSchema({ params: idParamsSchema }),
  adminController.deleteBook
);

adminRouter.get('/users', adminController.listUsers);
adminRouter.patch(
  '/users/:id/role',
  validateSchema({ params: idParamsSchema, body: updateUserRoleSchema }),
  adminController.updateUserRole
);
adminRouter.patch(
  '/users/:id/approval',
  validateSchema({ params: idParamsSchema, body: updateUserApprovalSchema }),
  adminController.updateUserApproval
);

adminRouter.delete(
  '/articles/:id',
  validateSchema({ params: idParamsSchema }),
  adminController.deleteArticle
);

adminRouter.delete(
  '/directory/:id',
  validateSchema({ params: idParamsSchema }),
  adminController.deleteDirectoryEntry
);
