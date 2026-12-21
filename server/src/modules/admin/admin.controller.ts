import type { NextFunction, Request, Response } from 'express';
import { adminService } from './admin.service.js';
import type { CreateBookInput } from './admin.schema.js';

export const adminController = {
  async getOverview(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const overview = await adminService.getOverview();
      res.status(200).json({ success: true, data: overview });
    } catch (error) {
      next(error);
    }
  },

  async listOrders(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const orders = await adminService.listOrders();
      res.status(200).json({ success: true, data: orders });
    } catch (error) {
      next(error);
    }
  },

  async updateOrderStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = Number(req.params.id);
      const { status } = req.body as { status: string };
      const updated = await adminService.updateOrderStatus(id, status);
      res.status(200).json({ success: true, data: updated });
    } catch (error) {
      next(error);
    }
  },

  async listInquiries(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const inquiries = await adminService.listInquiries();
      res.status(200).json({ success: true, data: inquiries });
    } catch (error) {
      next(error);
    }
  },

  async updateInquiryStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = Number(req.params.id);
      const { status } = req.body as { status: string };
      const updated = await adminService.updateInquiryStatus(id, status);
      res.status(200).json({ success: true, data: updated });
    } catch (error) {
      next(error);
    }
  },

  async createBook(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const input = req.body as CreateBookInput;
      const created = await adminService.createBook(input);
      res.status(201).json({ success: true, data: created });
    } catch (error) {
      next(error);
    }
  },

  async updateBookStock(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = Number(req.params.id);
      const { stockQty, priceLkr } = req.body as { stockQty: number; priceLkr?: number };
      const updated = await adminService.updateBookStock(id, stockQty, priceLkr);
      res.status(200).json({ success: true, data: updated });
    } catch (error) {
      next(error);
    }
  },

  async listBooks(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const books = await adminService.listBooks();
      res.status(200).json({ success: true, data: books });
    } catch (error) {
      next(error);
    }
  },

  async deleteBook(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = Number(req.params.id);
      const deleted = await adminService.deleteBook(id);
      res.status(200).json({ success: true, data: deleted });
    } catch (error) {
      next(error);
    }
  },

  async listUsers(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const users = await adminService.listUsers();
      res.status(200).json({ success: true, data: users });
    } catch (error) {
      next(error);
    }
  },

  async updateUserRole(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const targetUserId = Number(req.params.id);
      const { role } = req.body as { role: string };
      const updated = await adminService.updateUserRole(req.user!.id, targetUserId, role);
      res.status(200).json({ success: true, data: updated });
    } catch (error) {
      next(error);
    }
  },

  async updateUserApproval(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const targetUserId = Number(req.params.id);
      const { approvalStatus } = req.body as { approvalStatus: string };
      const updated = await adminService.updateUserApproval(targetUserId, approvalStatus);
      res.status(200).json({ success: true, data: updated });
    } catch (error) {
      next(error);
    }
  },

  async deleteArticle(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = Number(req.params.id);
      const deleted = await adminService.deleteArticle(id);
      res.status(200).json({ success: true, data: deleted });
    } catch (error) {
      next(error);
    }
  },

  async deleteDirectoryEntry(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = Number(req.params.id);
      const deleted = await adminService.deleteDirectoryEntry(id);
      res.status(200).json({ success: true, data: deleted });
    } catch (error) {
      next(error);
    }
  },
};
