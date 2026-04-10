import type { ProductDtoParams } from '../types'

export const productKeys = {
  key: () => ['admin-products'] as const,
  list: (params: ProductDtoParams) => [...productKeys.key(), 'list', params] as const,
  getOne: (id: string) => [...productKeys.key(), 'getOne', id] as const,
}
