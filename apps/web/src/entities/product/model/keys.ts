import type { ProductListParams } from '../types'

export const productKeys = {
  key: () => ['products'] as const,
  homepage: () => [...productKeys.key(), 'homepage'] as const,
  list: (params: ProductListParams) => [...productKeys.key(), 'list', params] as const,
  byId: (id: string) => [...productKeys.key(), 'id', id] as const,
  search: (params: { q: string; page?: number }) => [...productKeys.key(), 'search', params] as const,
}
