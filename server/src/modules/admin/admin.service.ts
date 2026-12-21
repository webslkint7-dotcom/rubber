import { AppError } from '../../middleware/errorHandler.js';
import { adminRepository } from './admin.repository.js';
import type { CreateBookInput } from './admin.schema.js';

export const adminService = {
  async getOverview() {
    return adminRepository.getOverviewCounts();
  },

  async listOrders() {
    return adminRepository.listOrders();
  },

  async updateOrderStatus(orderId: number, status: string) {
    const updated = await adminRepository.updateOrderStatus(orderId, status);
    if (!updated) {
      throw new AppError(404, 'Order not found', 'ORDER_NOT_FOUND');
    }
    return { id: orderId, status };
  },

  async listInquiries() {
    return adminRepository.listInquiries();
  },

  async updateInquiryStatus(inquiryId: number, status: string) {
    const updated = await adminRepository.updateInquiryStatus(inquiryId, status);
    if (!updated) {
      throw new AppError(404, 'Inquiry not found', 'INQUIRY_NOT_FOUND');
    }
    return { id: inquiryId, status };
  },

  async createBook(input: CreateBookInput) {
    const id = await adminRepository.createBook(input);
    return { id };
  },

  async updateBookStock(bookId: number, stockQty: number, priceLkr?: number) {
    const updated = await adminRepository.updateBookStock(bookId, stockQty, priceLkr);
    if (!updated) {
      throw new AppError(404, 'Book not found', 'BOOK_NOT_FOUND');
    }
    return { id: bookId, stockQty, ...(priceLkr !== undefined ? { priceLkr } : {}) };
  },

  async listBooks() {
    return adminRepository.listBooks();
  },

  async deleteBook(bookId: number) {
    const deleted = await adminRepository.deleteBook(bookId);
    if (!deleted) {
      throw new AppError(404, 'Book not found', 'BOOK_NOT_FOUND');
    }
    return { id: bookId, deleted: true };
  },

  async listUsers() {
    return adminRepository.listUsers();
  },

  async updateUserRole(actingAdminId: number, targetUserId: number, role: string) {
    if (actingAdminId === targetUserId && role !== 'admin') {
      throw new AppError(400, 'You cannot remove your own admin role', 'SELF_DEMOTION_BLOCKED');
    }
    const updated = await adminRepository.updateUserRole(targetUserId, role);
    if (!updated) {
      throw new AppError(404, 'User not found', 'USER_NOT_FOUND');
    }
    return { id: targetUserId, role };
  },

  async updateUserApproval(targetUserId: number, approvalStatus: string) {
    const updated = await adminRepository.updateUserApproval(targetUserId, approvalStatus);
    if (!updated) {
      throw new AppError(404, 'User not found', 'USER_NOT_FOUND');
    }
    return { id: targetUserId, approvalStatus };
  },

  async deleteArticle(articleId: number) {
    const deleted = await adminRepository.deleteArticle(articleId);
    if (!deleted) {
      throw new AppError(404, 'Article not found', 'ARTICLE_NOT_FOUND');
    }
    return { id: articleId, deleted: true };
  },

  async deleteDirectoryEntry(entryId: number) {
    const deleted = await adminRepository.deleteDirectoryEntry(entryId);
    if (!deleted) {
      throw new AppError(404, 'Directory entry not found', 'ENTRY_NOT_FOUND');
    }
    return { id: entryId, deleted: true };
  },
};
