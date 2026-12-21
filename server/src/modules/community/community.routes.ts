import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/auth.js';
import { publicFormRateLimiter } from '../../middleware/rateLimit.js';
import { validateSchema } from '../../middleware/validateSchema.js';
import { communityController } from './community.controller.js';
import {
  createInquirySchema,
  newsletterSchema,
  createNewsSchema,
  newsIdParamsSchema,
} from './community.schema.js';

export const communityRouter = Router();

communityRouter.post('/newsletter', publicFormRateLimiter, validateSchema({ body: newsletterSchema }), communityController.subscribe);

communityRouter.get('/events', communityController.listEvents);
communityRouter.get('/news', communityController.listNews);
communityRouter.get(
  '/news/:id',
  validateSchema({ params: newsIdParamsSchema }),
  communityController.getNewsById
);
communityRouter.post(
  '/news',
  authenticate,
  requireRole('editor', 'admin'),
  validateSchema({ body: createNewsSchema }),
  communityController.createNews
);
communityRouter.post(
  '/inquiries',
  publicFormRateLimiter,
  validateSchema({ body: createInquirySchema }),
  communityController.submitInquiry
);
