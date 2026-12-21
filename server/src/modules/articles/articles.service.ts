import { AppError } from '../../middleware/errorHandler.js';
import { articlesRepository } from './articles.repository.js';
import type { CreateArticleInput, ListArticlesQuery } from './articles.schema.js';

export const articlesService = {
  async list(query: ListArticlesQuery) {
    const { items, total } = await articlesRepository.list(query);
    return {
      items,
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / query.limit)),
      },
    };
  },

  async getBySlug(slug: string) {
    const article = await articlesRepository.findBySlug(slug);
    if (!article) {
      throw new AppError(404, 'Article not found', 'ARTICLE_NOT_FOUND');
    }
    return article;
  },

  async create(input: CreateArticleInput) {
    const existing = await articlesRepository.findBySlug(input.slug);
    if (existing) {
      throw new AppError(409, 'An article with this slug already exists', 'SLUG_EXISTS');
    }
    const id = await articlesRepository.create(input);
    return { id, slug: input.slug };
  },

  async setPublished(id: number, isPublished: boolean) {
    const updated = await articlesRepository.setPublished(id, isPublished);
    if (!updated) {
      throw new AppError(404, 'Article not found', 'ARTICLE_NOT_FOUND');
    }
    return { id, isPublished };
  },
};
