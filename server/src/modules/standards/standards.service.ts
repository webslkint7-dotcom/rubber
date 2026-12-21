import { standardsRepository } from './standards.repository.js';

export const standardsService = {
  async list(body?: string, q?: string) {
    return standardsRepository.list(body, q);
  },
};
