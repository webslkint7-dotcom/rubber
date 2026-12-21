import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/auth.js';
import { validateSchema } from '../../middleware/validateSchema.js';
import { articlesController } from './articles.controller.js';
import {
  articleIdParamsSchema,
  createArticleSchema,
  listArticlesQuerySchema,
  slugParamsSchema,
  togglePublishSchema,
} from './articles.schema.js';

export const articlesRouter = Router();

articlesRouter.get(
  '/',
  validateSchema({ query: listArticlesQuerySchema }),
  articlesController.list
);

articlesRouter.get(
  '/:slug',
  validateSchema({ params: slugParamsSchema }),
  articlesController.getBySlug
);

articlesRouter.post(
  '/',
  authenticate,
  requireRole('editor', 'admin'),
  validateSchema({ body: createArticleSchema }),
  articlesController.create
);

articlesRouter.patch(
  '/:id/publish',
  authenticate,
  requireRole('editor', 'admin'),
  validateSchema({ params: articleIdParamsSchema, body: togglePublishSchema }),
  articlesController.setPublished
);
