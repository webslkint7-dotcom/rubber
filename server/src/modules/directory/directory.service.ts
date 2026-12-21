import { directoryRepository } from './directory.repository.js';
import type {
  CreateDirectoryEntryInput,
  DirectorySection,
  ListDirectoryQuery,
} from './directory.schema.js';

export const directoryService = {
  async listBySection(section: DirectorySection, query: ListDirectoryQuery) {
    const { items, total, facets } = await directoryRepository.listBySection(section, query);
    return {
      items,
      facets,
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / query.limit)),
      },
    };
  },

  async create(input: CreateDirectoryEntryInput) {
    const id = await directoryRepository.create(input);
    return { id };
  },
};
