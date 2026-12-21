import type { NextFunction, Request, Response } from 'express';
import { directoryService } from './directory.service.js';
import type {
  CreateDirectoryEntryInput,
  DirectorySection,
  ListDirectoryQuery,
} from './directory.schema.js';

export const directoryController = {
  async listBySection(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const section = req.params.section as DirectorySection;
      const query = req.query as unknown as ListDirectoryQuery;
      const result = await directoryService.listBySection(section, query);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  },

  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const input = req.body as CreateDirectoryEntryInput;
      const created = await directoryService.create(input);
      res.status(201).json({ success: true, data: created });
    } catch (error) {
      next(error);
    }
  },
};
