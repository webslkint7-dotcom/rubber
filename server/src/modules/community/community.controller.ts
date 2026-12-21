import type { NextFunction, Request, Response } from 'express';
import { communityService } from './community.service.js';
import { communityRepository } from './community.repository.js';
import type { CreateInquiryInput, CreateNewsInput } from './community.schema.js';

export const communityController = {
  async subscribe(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await communityRepository.subscribe(req.body.email);
      res.status(200).json({ success: true });
    } catch (error) {
      next(error);
    }
  },
  async listEvents(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const events = await communityService.listEvents();
      res.status(200).json({ success: true, data: events });
    } catch (error) {
      next(error);
    }
  },

  async listNews(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const news = await communityService.listNews();
      res.status(200).json({ success: true, data: news });
    } catch (error) {
      next(error);
    }
  },

  async getNewsById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = Number(req.params.id);
      const item = await communityService.getNewsById(id);
      res.status(200).json({ success: true, data: item });
    } catch (error) {
      next(error);
    }
  },

  async createNews(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const input = req.body as CreateNewsInput;
      const created = await communityService.createNews(req.user!.id, input);
      res.status(201).json({ success: true, data: created });
    } catch (error) {
      next(error);
    }
  },

  async submitInquiry(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const input = req.body as CreateInquiryInput;
      const result = await communityService.submitInquiry(input, req.user?.id);
      res.status(201).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  },
};
