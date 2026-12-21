import { Router } from 'express';
import { z } from 'zod';
import { validateSchema } from '../../middleware/validateSchema.js';
import { standardsController } from './standards.controller.js';

const standardsQuerySchema = z.object({
  body: z.enum(['BS_ISO', 'ASTM', 'MIL', 'DTD', 'AMS', 'FIRE', 'OTHER']).optional(),
  q: z.string().trim().max(120).optional(),
});

export const standardsRouter = Router();

standardsRouter.get('/', validateSchema({ query: standardsQuerySchema }), standardsController.list);
