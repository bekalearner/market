import { api } from '@/shared/api/client'
import type { PaginatedResponse } from '@/shared/api/_common'
import type { Product, ProductListItem, ProductDtoParams, ProductDataDto } from '../types'

export const productService = {
  list: (params: ProductDtoParams): Promise<PaginatedResponse<ProductListItem>> =>
    api.get('/admin/products', { params }).then((r) => r.data),
  getOne: (id: string): Promise<Product> =>
    api.get(`/admin/products/${id}`).then((r) => r.data.data ?? r.data),
  add: (data: ProductDataDto): Promise<Product> =>
    api.post('/admin/products', data).then((r) => r.data.data ?? r.data),
  edit: (payload: { id: string; data: Partial<ProductDataDto> }): Promise<Product> =>
    api.patch(`/admin/products/${payload.id}`, payload.data).then((r) => r.data.data ?? r.data),
  remove: (id: string): Promise<void> =>
    api.delete(`/admin/products/${id}`).then(() => undefined),
}
