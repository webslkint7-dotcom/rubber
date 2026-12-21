import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/auth.js';
import { validateSchema } from '../../middleware/validateSchema.js';
import { directoryController } from './directory.controller.js';
import {
  createDirectoryEntrySchema,
  directorySectionParamsSchema,
  listDirectoryQuerySchema,
} from './directory.schema.js';

export const directoryRouter = Router();

directoryRouter.get(
  '/:section',
  validateSchema({ params: directorySectionParamsSchema, query: listDirectoryQuerySchema }),
  directoryController.listBySection
);

directoryRouter.post(
  '/',
  authenticate,
  requireRole('editor', 'admin'),
  validateSchema({ body: createDirectoryEntrySchema }),
  directoryController.create
);
