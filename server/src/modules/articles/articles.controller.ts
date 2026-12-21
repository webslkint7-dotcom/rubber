import type { NextFunction, Request, Response } from 'express';
import { articlesService } from './articles.service.js';
import type { CreateArticleInput, ListArticlesQuery } from './articles.schema.js';

export const articlesController = {
  async list(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const query = req.query as unknown as ListArticlesQuery;
      const result = await articlesService.list(query);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  },

  async getBySlug(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const slug = req.params.slug as string;
      const article = await articlesService.getBySlug(slug);
      res.status(200).json({ success: true, data: article });
    } catch (error) {
      next(error);
    }
  },

  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const input = req.body as CreateArticleInput;
      const created = await articlesService.create(input);
      res.status(201).json({ success: true, data: created });
    } catch (error) {
      next(error);
    }
  },

  async setPublished(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = Number(req.params.id);
      const { isPublished } = req.body as { isPublished: boolean };
      const updated = await articlesService.setPublished(id, isPublished);
      res.status(200).json({ success: true, data: updated });
    } catch (error) {
      next(error);
    }
  },
};
