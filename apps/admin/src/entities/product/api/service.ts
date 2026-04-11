import { createCrudService } from '@/shared/lib/crud'
import { api } from '@/shared/api/client'
import type { PaginatedResponse } from '@/shared/api/_common'
import type { Product, ProductListItem, ProductDtoParams, ProductDataDto } from '../types'

export const productService = {
  ...createCrudService<Product, ProductDataDto>('/admin/products'),
  // Override list: returns ProductListItem instead of Product
  list: (params: ProductDtoParams): Promise<PaginatedResponse<ProductListItem>> =>
    api.get('/admin/products', { params }).then((r) => r.data),
}
