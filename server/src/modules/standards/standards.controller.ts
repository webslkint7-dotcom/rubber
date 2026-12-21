import type { NextFunction, Request, Response } from 'express';
import { standardsService } from './standards.service.js';

export const standardsController = {
  async list(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const body = typeof req.query.body === 'string' ? req.query.body : undefined;
      const q = typeof req.query.q === 'string' ? req.query.q : undefined;
      const standards = await standardsService.list(body, q);
      res.status(200).json({ success: true, data: standards });
    } catch (error) {
      next(error);
    }
  },
};
