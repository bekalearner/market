import { api } from '@/shared/api/client'
import type { PaginatedResponse } from '@/shared/api/_common'
import type { Product, ProductListItem, ProductListParams, HomepageData } from '../types'

function toPaginated<T>(raw: Record<string, unknown>): PaginatedResponse<T> {
  if (raw.meta) return raw as unknown as PaginatedResponse<T>;
  const items = (raw.items ?? raw.data ?? []) as T[];
  const total = (raw.total ?? 0) as number;
  const page = (raw.page ?? 1) as number;
  const limit = (raw.limit ?? 20) as number;
  return { data: items, meta: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 } };
}

export const productService = {
  getHomepage: (): Promise<HomepageData> =>
    api.get('/products/homepage').then((r) => r.data.data ?? r.data),
  getList: (params: ProductListParams): Promise<PaginatedResponse<ProductListItem>> =>
    api.get('/products', { params }).then((r) => toPaginated(r.data)),
  getById: (id: string): Promise<Product> =>
    api.get(`/products/${id}`).then((r) => r.data.data ?? r.data),
  search: (params: { q: string; page?: number; limit?: number }): Promise<PaginatedResponse<ProductListItem>> =>
    api.get('/search', { params }).then((r) => toPaginated(r.data)),
}
