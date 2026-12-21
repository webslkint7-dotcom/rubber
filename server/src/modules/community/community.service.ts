import { AppError } from '../../middleware/errorHandler.js';
import { authRepository } from '../auth/auth.repository.js';
import { communityRepository } from './community.repository.js';
import type { CreateInquiryInput, CreateNewsInput } from './community.schema.js';

export const communityService = {
  async listEvents() {
    return communityRepository.listByType('event');
  },

  async listNews() {
    return communityRepository.listByType('news');
  },

  async getNewsById(id: number) {
    const item = await communityRepository.findNewsById(id);
    if (!item) {
      throw new AppError(404, 'News article not found', 'NEWS_NOT_FOUND');
    }
    return item;
  },

  async createNews(userId: number, input: CreateNewsInput) {
    const user = await authRepository.findUserById(userId);
    if (!user) {
      throw new AppError(401, 'User account not found', 'UNAUTHORIZED');
    }
    if (user.role !== 'admin' && user.approval_status !== 'approved') {
      throw new AppError(
        403,
        'Your News Writer account is awaiting administrator approval before publishing.',
        'WRITER_NOT_APPROVED'
      );
    }

    const id = await communityRepository.createNews(input);
    return communityRepository.findNewsById(id);
  },

  async submitInquiry(input: CreateInquiryInput, userId?: number) {
    const inquiryId = await communityRepository.createInquiry(input, userId);
    return { id: inquiryId, status: 'new' as const };
  },
};
