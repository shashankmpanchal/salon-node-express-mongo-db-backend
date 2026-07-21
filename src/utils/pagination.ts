import type { PaginationMeta, PaginationQuery } from '../types/index.js';

export const getPagination = (query: PaginationQuery) => {
  const page = Math.max(Number(query.page || 1), 1);
  const limit = Math.min(Math.max(Number(query.limit || 10), 1), 100);
  const skip = (page - 1) * limit;

  return { page, limit, skip };
};

export const buildPaginationMeta = (page: number, limit: number, total: number): PaginationMeta => ({
  page,
  limit,
  total,
  pages: Math.ceil(total / limit) || 1
});
